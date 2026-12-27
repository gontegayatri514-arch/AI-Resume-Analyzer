
const db = require("../../config/db");

// Find user by email
const findUserByEmail = (email) => {
    return new Promise((resolve, reject) => {
        db.query(
            "SELECT * FROM users WHERE email = ?",
            [email],
            (err, results) => {
                if (err) {
                    return reject(err);
                }

                resolve(results[0] || null);
            }
        );
    });
};

// Create new user
const createUser = (fullName, email, hashedPassword) => {
    return new Promise((resolve, reject) => {
        db.query(
            "INSERT INTO users (full_name, email, password) VALUES (?, ?, ?)",
            [fullName, email, hashedPassword],
            (err, result) => {
                if (err) {
                    return reject(err);
                }

                resolve({
                    id: result.insertId,
                    fullName,
                    email
                });
            }
        );
    });
};

// Find user by ID
const findUserById = (id) => {
    return new Promise((resolve, reject) => {
        db.query(
            "SELECT id, full_name, email FROM users WHERE id = ?",
            [id],
            (err, results) => {
                if (err) {
                    return reject(err);
                }

                resolve(results[0] || null);
            }
        );
    });
};

module.exports = {
    findUserByEmail,
    createUser,
    findUserById
};
