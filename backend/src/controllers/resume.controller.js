
const calculateATSScore = require("../services/atsScore.service");
const analyzeSkills = require("../../skillsAnalyzer");
const generateSuggestions = require("../../suggestions");
const db = require("../../config/db");

// Skills Analysis Controller
const analyzeResume = (req, res) => {
    try {
        const { text } = req.body;

        if (!text) {
            return res.status(400).json({
                message: "Resume text is required"
            });
        }

        const skills = analyzeSkills(text);

        res.status(200).json({
            message: "Skills analyzed successfully",
            skills
        });

    } catch (error) {
        res.status(500).json({
            message: "Skills analysis failed",
            error: error.message
        });
    }
};

// Suggestions Controller
const getSuggestions = (req, res) => {
    try {
        const { text } = req.body;

        if (!text) {
            return res.status(400).json({
                message: "Resume text is required"
            });
        }

        const suggestions = generateSuggestions(text);

        res.status(200).json({
            message: "Suggestions generated successfully",
            suggestions
        });

    } catch (error) {
        res.status(500).json({
            message: "Suggestions generation failed",
            error: error.message
        });
    }
};

// ATS Score Controller
const getATSScore = (req, res) => {
    try {
        const { text } = req.body;

        if (!text) {
            return res.status(400).json({
                message: "Resume text is required"
            });
        }

        const result = calculateATSScore(text);

        res.status(200).json(result);

    } catch (error) {
        res.status(500).json({
            message: "ATS score calculation failed",
            error: error.message
        });
    }
};

// Save ATS Score and Suggestions
const saveAnalysis = (req, res) => {
    try {
        const { resumeId, atsScore, suggestions } = req.body;

        const userId = req.user.id;

        if (
            !Number.isInteger(Number(resumeId)) ||
            Number(resumeId) <= 0
        ) {
            return res.status(400).json({
                message: "Valid resume ID is required"
            });
        }

        if (
            !Number.isInteger(Number(atsScore)) ||
            Number(atsScore) < 0 ||
            Number(atsScore) > 100
        ) {
            return res.status(400).json({
                message: "Valid ATS score is required"
            });
        }

        if (!Array.isArray(suggestions)) {
            return res.status(400).json({
                message: "Suggestions must be an array"
            });
        }

        // Verify resume ownership
        const checkSql = `
            SELECT id FROM resumes
            WHERE id = ? AND user_id = ?
        `;

        db.query(
            checkSql,
            [Number(resumeId), userId],
            (checkError, results) => {
                if (checkError) {
                    console.error("Resume Check Error:", checkError);

                    return res.status(500).json({
                        message: "Resume verification failed"
                    });
                }

                if (results.length === 0) {
                    return res.status(404).json({
                        message: "Resume not found for this user"
                    });
                }

                // Save analysis
                const insertSql = `
                    INSERT INTO analysis_results
                    (resume_id, ats_score, suggestions)
                    VALUES (?, ?, ?)
                `;

                db.query(
                    insertSql,
                    [
                        Number(resumeId),
                        Number(atsScore),
                        JSON.stringify(suggestions)
                    ],
                    (err, result) => {
                        if (err) {
                            console.error("Analysis Save Error:", err);

                            return res.status(500).json({
                                message: "Analysis database save failed"
                            });
                        }

                        return res.status(201).json({
                            message: "Analysis saved successfully",
                            analysisId: result.insertId,
                            resumeId: Number(resumeId),
                            atsScore: Number(atsScore)
                        });
                    }
                );
            }
        );

    } catch (error) {
        console.error("Analysis Save Error:", error);

        res.status(500).json({
            message: "Analysis save failed"
        });
    }
};

module.exports = {
    analyzeResume,
    getSuggestions,
    getATSScore,
    saveAnalysis
};
