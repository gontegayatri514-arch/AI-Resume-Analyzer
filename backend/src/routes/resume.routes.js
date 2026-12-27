
const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload.middleware");
const verifyToken = require("../middleware/auth.middleware");

// Controllers
const {
    getResumeHistory,
    deleteResumeHistory
} = require("../controllers/history.controller");

const {
    analyzeResume,
    getSuggestions,
    getATSScore,
    saveAnalysis
} = require("../controllers/resume.controller");

const {
    extractResume
} = require("../controllers/resumeParser.controller");

// Resume APIs
router.post(
    "/extract",
    verifyToken,
    upload.single("resume"),
    extractResume
);

router.post("/analyze", analyzeResume);
router.post("/suggestions", getSuggestions);
router.post("/ats-score", getATSScore);

// Protected Resume History APIs
router.get("/history", verifyToken, getResumeHistory);
router.delete("/history/:id", verifyToken, deleteResumeHistory);

// Protected Save Analysis API
router.post("/save-analysis", verifyToken, saveAnalysis);

console.log("ATS Score route registered");
console.log("Save Analysis route registered");

module.exports = router;
