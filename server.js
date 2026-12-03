
const express = require("express");
const path = require("path");

const db = require("./database/db");
const submissionRoutes = require("./routes/submissions");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// Submission API routes
app.use("/api/submissions", submissionRoutes);

// Default route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
