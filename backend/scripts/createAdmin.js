
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
require("dotenv").config();

async function createAdmin() {
    let db;

    try {
        const username = process.argv[2];

        if (!username || !/^[a-zA-Z0-9_]{3,50}$/.test(username)) {
            throw new Error(
                "Provide a username containing 3-50 letters, numbers or underscores."
            );
        }

        if (!process.env.ADMIN_PASSWORD) {
            throw new Error("ADMIN_PASSWORD is missing.");
        }

        if (process.env.ADMIN_PASSWORD.length < 12) {
            throw new Error("Use a password with at least 12 characters.");
        }

        db = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        const hashedPassword = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            12
        );

        await db.execute(
            `INSERT INTO admin_users (username, password)
             VALUES (?, ?)
             ON DUPLICATE KEY UPDATE password = VALUES(password)`,
            [username, hashedPassword]
        );

        console.log("Administrator account created successfully!");

    } catch (error) {
        console.error("Admin creation failed:", error.message);
        process.exitCode = 1;

    } finally {
        if (db) await db.end();
    }
}

createAdmin();
