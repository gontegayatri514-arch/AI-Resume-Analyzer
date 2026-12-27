
const path = require("path");
const db = require("../../config/db");
const extractResumeText = require("../services/resumeParser.service");

const extractResume = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a PDF resume"
            });
        }

        const ext = path.extname(req.file.originalname).toLowerCase();

        if (ext !== ".pdf") {
            return res.status(400).json({
                message: "Text extraction currently supports PDF only"
            });
        }

        const extractedText = await extractResumeText(req.file.path);

        const sql = `
            INSERT INTO resumes (user_id, file_name, extracted_text)
            VALUES (?, ?, ?)
        `;

        const userId = req.user.id;

        db.query(
            sql,
            [userId, req.file.originalname, extractedText],
            (err, result) => {
                if (err) {
                    console.error("Database Insert Error:", err);

                    return res.status(500).json({
                        message: "Resume database save failed"
                    });
                }

                return res.status(200).json({
                    message: "PDF extracted and saved successfully",
                    resumeId: result.insertId,
                    fileName: req.file.originalname,
                    text: extractedText
                });
            }
        );

    } catch (error) {
        console.error("Resume Extraction Error:", error);

        return res.status(500).json({
            message: "PDF text extraction failed",
            error: error.message
        });
    }
};

module.exports = { extractResume };
