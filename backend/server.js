
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const db = require("./config/db");

const resumeRoutes = require("./src/routes/resume.routes");
const authRoutes = require("./src/routes/auth.routes");
const jobMatchRoutes = require("./src/routes/jobMatch.routes");

const upload = require("./src/middleware/upload.middleware");
const errorHandler = require("./src/middleware/error.middleware");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Upload Folder
const uploadDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Home API
app.get("/", (req, res) => {
    res.send("AI Resume Analyzer Backend is Running!");
});

// Test API
app.get("/test", (req, res) => {
    res.send("TEST ROUTE WORKING");
});

// Health API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        message: "Backend is working successfully"
    });
});

// Resume Routes
app.use("/api/resume", resumeRoutes);
console.log("Resume routes loaded successfully");

// Auth Routes
app.use("/api/auth", authRoutes);
console.log("Auth routes loaded successfully");


// Job Matching Routes
app.use("/api/job-match", jobMatchRoutes);
console.log("Job Matching routes loaded successfully");

// Resume Upload API
app.post(
    "/api/resume/upload",
    upload.single("resume"),
    (req, res) => {
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a resume"
            });
        }

        res.status(200).json({
            message: "Resume uploaded successfully",
            filename: req.file.filename
        });
    }
);

// 404 Error Handling
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// Global Error Handling
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log("Backend server running on port " + PORT);
    console.log("Server file:", __filename);
});
