
const db = require("../../config/db");

// Get resume history of a particular user
const getResumeHistory = (userId) => {
    return new Promise((resolve, reject) => {
        const sql = `
            SELECT
                r.id AS resumeId,
                r.file_name AS fileName,
                r.extracted_text AS extractedText,
                r.uploaded_at AS uploadedAt,
                a.ats_score AS atsScore,
                a.suggestions AS suggestions,
                a.created_at AS analyzedAt
            FROM resumes r
            LEFT JOIN analysis_results a
                ON r.id = a.resume_id
            WHERE r.user_id = ?
            ORDER BY r.uploaded_at DESC
        `;

        db.query(sql, [userId], (err, results) => {
            if (err) {
                return reject(err);
            }

            resolve(results);
        });
    });
};

// Delete resume of a particular user
const deleteResume = (resumeId, userId) => {
    return new Promise((resolve, reject) => {
        db.query(
            "DELETE FROM resumes WHERE id = ? AND user_id = ?",
            [resumeId, userId],
            (err, result) => {
                if (err) {
                    return reject(err);
                }

                resolve(result);
            }
        );
    });
};

module.exports = {
    getResumeHistory,
    deleteResume
};
