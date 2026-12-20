
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const db = require("../config/database");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ===================================
// 1. ADMINISTRATOR LOGIN
// ===================================
router.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        if (
            typeof username !== "string" ||
            typeof password !== "string" ||
            !username.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Username and password are required."
            });
        }

        const [admins] = await db.execute(
            "SELECT id, username, password FROM admin_users WHERE username = ?",
            [username.trim()]
        );

        if (admins.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid username or password."
            });
        }

        const admin = admins[0];

        const passwordMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid username or password."
            });
        }

        const token = jwt.sign(
            {
                id: admin.id,
                username: admin.username
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({
            success: true,
            message: "Login successful.",
            token,
            admin: {
                id: admin.id,
                username: admin.username
            }
        });

    } catch (error) {
        console.error("Admin login error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to process login."
        });
    }
});


// ===================================
// 2. VIEW CONTACT MESSAGES
// ===================================
router.get("/messages", authMiddleware, async (req, res) => {
    try {
        const [messages] = await db.execute(
            `SELECT id, name, email, subject, message, created_at
             FROM contact_messages
             ORDER BY created_at DESC
             LIMIT 100`
        );

        res.json({
            success: true,
            count: messages.length,
            messages
        });

    } catch (error) {
        console.error("Message retrieval error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve messages."
        });
    }
});


// ===================================
// 3. DASHBOARD STATISTICS
// ===================================
router.get("/stats", authMiddleware, async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT
                COUNT(*) AS totalMessages,
                COALESCE(
                    SUM(CASE
                        WHEN DATE(created_at) = CURDATE()
                        THEN 1
                        ELSE 0
                    END),
                    0
                ) AS todayMessages
             FROM contact_messages`
        );

        res.json({
            success: true,
            stats: rows[0]
        });

    } catch (error) {
        console.error("Dashboard statistics error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve dashboard statistics."
        });
    }
});

// DELETE A CONTACT MESSAGE
router.delete("/messages/:id", authMiddleware, async (req, res) => {
    try {
        const id = Number(req.params.id);

        // Validate message ID
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid message ID."
            });
        }

        // Delete message from database
        const [result] = await db.execute(
            "DELETE FROM contact_messages WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Message not found."
            });
        }

        res.json({
            success: true,
            message: "Message deleted successfully."
        });

    } catch (error) {
        console.error("Delete message error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to delete message."
        });
    }
});


// ===================================
// 5. CHANGE ADMIN PASSWORD
// ===================================
router.put("/change-password", authMiddleware, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        // Validate input
        if (
            typeof currentPassword !== "string" ||
            typeof newPassword !== "string" ||
            !currentPassword ||
            !newPassword
        ) {
            return res.status(400).json({
                success: false,
                message: "Both passwords are required."
            });
        }

        if (newPassword.length < 12) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 12 characters."
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: "New password must be different from the current password."
            });
        }

        // Find the logged-in administrator
        const [admins] = await db.execute(
            "SELECT id, password FROM admin_users WHERE id = ?",
            [req.admin.id]
        );

        if (admins.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Administrator account not found."
            });
        }

        const admin = admins[0];

        // Verify current password
        const passwordMatch = await bcrypt.compare(
            currentPassword,
            admin.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        // Hash the new password
        const hashedPassword = await bcrypt.hash(newPassword, 12);

        // Update password in MySQL
        await db.execute(
            "UPDATE admin_users SET password = ? WHERE id = ?",
            [hashedPassword, req.admin.id]
        );

        res.json({
            success: true,
            message: "Password changed successfully. Please log in again."
        });

    } catch (error) {
        console.error("Change password error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to change password."
        });
    }
});



module.exports = router;
