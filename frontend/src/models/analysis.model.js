
const db = require("../../config/db");

// Save ATS score and suggestions
const saveAnalysis = (resumeId, atsScore, suggestions) => {
    return new Promise((resolve, reject) => {
        const sql = `
            INSERT INTO analysis_results
            (resume_id, ats_score, suggestions)
            VALUES (?, ?, ?)
        `;

        db.query(
            sql,
            [resumeId, atsScore, JSON.stringify(suggestions)],
            (err, result) => {
                if (err) {
                    return reject(err);
                }

                resolve({
                    analysisId: result.insertId,
                    resumeId,
                    atsScore,
                    suggestions
                });
            }
        );
    });
};

// Get analysis by resume ID
const getAnalysisByResumeId = (resumeId) => {
    return new Promise((resolve, reject) => {
        db.query(
            "SELECT * FROM analysis_results WHERE resume_id = ? ORDER BY created_at DESC",
            [resumeId],
            (err, results) => {
                if (err) {
                    return reject(err);
                }

                resolve(results);
            }
        );
    });
};

module.exports = {
    saveAnalysis,
    getAnalysisByResumeId
};
