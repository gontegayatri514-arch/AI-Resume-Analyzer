
const express = require("express");
const router = express.Router();

const {
    createJobMatch,
    getJobMatchHistory
} = require("../controllers/jobMatch.controller");

const authMiddleware = require("../middleware/auth.middleware");

// Create Job Matching Analysis
router.post("/", authMiddleware, createJobMatch);

// Get Job Matching History
router.get("/history", authMiddleware, getJobMatchHistory);

module.exports = router;
