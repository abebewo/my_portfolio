
const express = require("express");
const router = express.Router();
const db = require("../config/database");

router.post("/", async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        // Check required fields
        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof subject !== "string" ||
            typeof message !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields."
            });
        }

        // Remove unnecessary spaces
        const cleanName = name.trim();
        const cleanEmail = email.trim();
        const cleanSubject = subject.trim();
        const cleanMessage = message.trim();

        // Check empty fields
        if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        // Check maximum lengths
        if (
            cleanName.length > 100 ||
            cleanEmail.length > 150 ||
            cleanSubject.length > 200 ||
            cleanMessage.length > 5000
        ) {
            return res.status(400).json({
                success: false,
                message: "One or more fields are too long."
            });
        }

        // Validate email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        // Save message in MySQL
        const sql = `
            INSERT INTO contact_messages
            (name, email, subject, message)
            VALUES (?, ?, ?, ?)
        `;

        await db.execute(sql, [
            cleanName,
            cleanEmail,
            cleanSubject,
            cleanMessage
        ]);

        return res.status(201).json({
            success: true,
            message: "Your message was submitted successfully!"
        });

    } catch (error) {
        console.error("Contact API error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again."
        });
    }
});

module.exports = router;
