
const calculateJobMatch = require("../services/jobMatch.service");

const {
    saveJobMatch,
    getJobMatches
} = require("../models/jobMatch.model");

const db = require("../../config/db");

// Create Job Match
const createJobMatch = async (req, res, next) => {
    try {
        const { resumeId, jobTitle, jobDescription } = req.body;
        const userId = req.user.id;

        if (!resumeId || !jobDescription) {
            return res.status(400).json({
                success: false,
                message: "Resume ID and Job Description are required"
            });
        }

        // Verify resume belongs to logged-in user
        db.query(
            "SELECT extracted_text FROM resumes WHERE id = ? AND user_id = ?",
            [resumeId, userId],
            async (err, results) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: "Database error"
                    });
                }

                if (!results.length) {
                    return res.status(404).json({
                        success: false,
                        message: "Resume not found"
                    });
                }

                try {
                    const resumeText = results[0].extracted_text;

                    const analysis = calculateJobMatch(
                        resumeText,
                        jobDescription
                    );

                    await saveJobMatch({
                        userId,
                        resumeId,
                        jobTitle: jobTitle || "Not specified",
                        jobDescription,
                        matchScore: analysis.matchScore,
                        matchingSkills: analysis.matchingSkills,
                        missingSkills: analysis.missingSkills,
                        recommendations: analysis.recommendations
                    });

                    return res.status(200).json({
                        success: true,
                        message: "Job matching completed successfully",
                        result: analysis
                    });

                } catch (error) {
                    return res.status(500).json({
                        success: false,
                        message: error.message
                    });
                }
            }
        );

    } catch (error) {
        next(error);
    }
};

// Get Job Match History
const getJobMatchHistory = async (req, res, next) => {
    try {
        const history = await getJobMatches(req.user.id);

        res.status(200).json({
            success: true,
            history
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createJobMatch,
    getJobMatchHistory
};
