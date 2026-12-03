
const Database = require("better-sqlite3");
const path = require("path");

const dbPath = path.join(__dirname, "deliverables.db");

const db = new Database(dbPath);

// Create submissions table

db.exec(`
    CREATE TABLE IF NOT EXISTS submissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        github_url TEXT NOT NULL,
        summary TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'Pending',
        feedback TEXT DEFAULT '',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

// Add demo data only when the database is empty
const count = db.prepare(
    "SELECT COUNT(*) AS total FROM submissions"
).get();

if (count.total === 0) {
    const insertDemo = db.prepare(`
        INSERT INTO submissions
        (title, github_url, summary, status, feedback)
        VALUES (?, ?, ?, ?, ?)
    `);

    insertDemo.run(
        "Student Management System",
        "https://github.com/octocat/Hello-World",
        "A web application to manage student records and details.",
        "Changes Requested",
        "Please improve the project documentation and add screenshots."
    );

    insertDemo.run(
        "Online Book Store",
        "https://github.com/octocat/Hello-World",
        "A web application for browsing and managing books online.",
        "Approved",
        ""
    );

    insertDemo.run(
        "Portfolio Website",
        "https://github.com/octocat/Hello-World",
        "A personal portfolio website showcasing projects and skills.",
        "Pending",
        ""
    );

    console.log("Demo submissions added successfully!");
}

console.log("SQLite database connected successfully!");

module.exports = db;
