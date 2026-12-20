
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

require("dotenv").config();

const db = require("./config/database");

const app = express();

const PORT = process.env.PORT || 5000;

// 1. Security headers
app.use(helmet());

// 2. Allow frontend requests
app.use(cors({
    origin: process.env.FRONTEND_ORIGIN || "http://127.0.0.1:8000"
}));

// 3. Parse JSON requests
app.use(express.json({ limit: "10kb" }));

// 4. Contact form rate limiter
const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

// 5. Admin login rate limiter
const adminLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false
});

// 6. Backend homepage
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Portfolio backend is running!"
    });
});

// 7. Database health check
app.get("/api/health", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.json({
            success: true,
            server: "running",
            database: "connected"
        });

    } catch (error) {
        console.error("Database health check failed:", error.message);

        res.status(503).json({
            success: false,
            server: "running",
            database: "disconnected"
        });
    }
});

// 8. Contact API
app.use(
    "/api/contact",
    contactLimiter,
    require("./routes/contactRoutes")
);

// 9. Admin login rate limiter
app.use("/api/admin/login", adminLoginLimiter);

// 10. Admin API
app.use("/api/admin", require("./routes/adminRoutes"));

// 11. Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found."
    });
});

// 12. Start server after checking MySQL
async function startServer() {
    try {
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing from .env");
        }

        await db.query("SELECT 1");

        console.log("MySQL database connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();
