
const express = require("express");
const router = express.Router();
const db = require("../database/db");

// Validate GitHub repository URL
function isValidGitHubUrl(value) {
    try {
        const url = new URL(value);

        const parts = url.pathname.split("/").filter(Boolean);

        return (
            url.protocol === "https:" &&
            url.hostname === "github.com" &&
            parts.length === 2 &&
            parts.every(part => /^[A-Za-z0-9._-]+$/.test(part)) &&
            !url.search &&
            !url.hash &&
            !url.username &&
            !url.password
        );
    } catch {
        return false;
    }
}

// API 1: Create a new submission
router.post("/", (req, res) => {
    const { title, github_url, summary } = req.body;

    if (
        typeof title !== "string" ||
        typeof github_url !== "string" ||
        typeof summary !== "string" ||
        !title.trim() ||
        !github_url.trim() ||
        !summary.trim()
    ) {
        return res.status(400).json({
            error: "All fields are required."
        });
    }

    if (title.trim().length > 100 || summary.trim().length > 1000) {
        return res.status(400).json({
            error: "Title must be within 100 characters and summary within 1000 characters."
        });
    }

    if (!isValidGitHubUrl(github_url.trim())) {
        return res.status(400).json({
            error: "Please enter a valid GitHub repository URL."
        });
    }

    try {
        const result = db.prepare(`
            INSERT INTO submissions
            (title, github_url, summary)
            VALUES (?, ?, ?)
        `).run(
            title.trim(),
            github_url.trim(),
            summary.trim()
        );

        const submission = db.prepare(`
            SELECT * FROM submissions WHERE id = ?
        `).get(result.lastInsertRowid);

        res.status(201).json({
            message: "Submission created successfully.",
            submission
        });

    } catch (error) {
        console.error("Submission error:", error);

        res.status(500).json({
            error: "Unable to create submission."
        });
    }
});

// API 2: Get all submissions
router.get("/", (req, res) => {
    try {
        const submissions = db.prepare(`
            SELECT * FROM submissions
            ORDER BY id DESC
        `).all();

        res.status(200).json(submissions);

    } catch (error) {
        console.error("Fetch error:", error);

        res.status(500).json({
            error: "Unable to fetch submissions."
        });
    }
});

// API 3: Review a submission
router.patch("/:id/review", (req, res) => {
    const id = Number(req.params.id);
    const { status, feedback } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Invalid submission ID."
        });
    }

    if (!["Approved", "Changes Requested"].includes(status)) {
        return res.status(400).json({
            error: "Invalid review status."
        });
    }

    if (status === "Changes Requested") {
        if (
            typeof feedback !== "string" ||
            !feedback.trim()
        ) {
            return res.status(400).json({
                error: "Feedback is required when requesting changes."
            });
        }

        if (feedback.trim().length > 1000) {
            return res.status(400).json({
                error: "Feedback must be within 1000 characters."
            });
        }
    }

    try {
        const existing = db.prepare(`
            SELECT id FROM submissions WHERE id = ?
        `).get(id);

        if (!existing) {
            return res.status(404).json({
                error: "Submission not found."
            });
        }

        const reviewFeedback =
            status === "Approved" ? "" : feedback.trim();

        db.prepare(`
            UPDATE submissions
            SET status = ?,
                feedback = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `).run(status, reviewFeedback, id);

        const updatedSubmission = db.prepare(`
            SELECT * FROM submissions WHERE id = ?
        `).get(id);

        res.status(200).json({
            message: "Review updated successfully.",
            submission: updatedSubmission
        });

    } catch (error) {
        console.error("Review error:", error);

        res.status(500).json({
            error: "Unable to update review."
        });
    }
});

module.exports = router;
