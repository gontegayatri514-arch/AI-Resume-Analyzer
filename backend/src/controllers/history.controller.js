
const {
    getResumeHistory: fetchHistory,
    deleteResume
} = require("../models/resume.model");

// Get Resume History
const getResumeHistory = async (req, res) => {
    try {
        const userId = req.user.id;

        const history = await fetchHistory(userId);

        res.status(200).json({
            message: "Resume history fetched successfully",
            history
        });

    } catch (error) {
        console.error("History Error:", error);

        res.status(500).json({
            message: "Failed to fetch resume history"
        });
    }
};

// Delete Resume
const deleteResumeHistory = async (req, res) => {
    try {
        const userId = req.user.id;
        const resumeId = Number(req.params.id);

        if (!Number.isInteger(resumeId) || resumeId <= 0) {
            return res.status(400).json({
                message: "Invalid resume ID"
            });
        }

        const result = await deleteResume(resumeId, userId);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Resume not found"
            });
        }

        res.status(200).json({
            message: "Resume deleted successfully"
        });

    } catch (error) {
        console.error("Delete Error:", error);

        res.status(500).json({
            message: "Failed to delete resume"
        });
    }
};

module.exports = {
    getResumeHistory,
    deleteResumeHistory
};
