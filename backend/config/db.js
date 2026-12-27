
const mysql = require("mysql2");

const db = mysql.createPool({
    host: "127.0.0.1",
    port: 3306,
    user: "root",
    password: "",
    database: "ai_resume_analyzer",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

db.getConnection((err, connection) => {
    if (err) {
        console.error("MySQL Connection Failed:", err);
        return;
    }

    console.log("MySQL Database Connected Successfully!");
    connection.release();
});

module.exports = db;
