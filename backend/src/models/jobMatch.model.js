
const db = require("../../config/db");

// Save Job Matching Result
const saveJobMatch = (data) => {
    return new Promise((resolve, reject) => {
        const sql = `
            INSERT INTO job_matches
            (
                user_id,
                resume_id,
                job_title,
                job_description,
                match_score,
                matching_skills,
                missing_skills,
                recommendations
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            data.userId,
            data.resumeId,
            data.jobTitle,
            data.jobDescription,
            data.matchScore,
            JSON.stringify(data.matchingSkills),
            JSON.stringify(data.missingSkills),
            JSON.stringify(data.recommendations)
        ];

        db.query(sql, values, (err, result) => {
            if (err) return reject(err);
            resolve(result);
        });
    });
};

// Get Job Matching History
const getJobMatches = (userId) => {
    return new Promise((resolve, reject) => {
        const sql = `
            SELECT *
            FROM job_matches
            WHERE user_id = ?
            ORDER BY created_at DESC
        `;

        db.query(sql, [userId], (err, results) => {
            if (err) return reject(err);
            resolve(results);
        });
    });
};

module.exports = {
    saveJobMatch,
    getJobMatches
};
