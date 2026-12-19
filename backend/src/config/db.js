const mysql = require("mysql2/promise");
require("dotenv").config();

// Make sure the important settings exist before the server starts
const required = ["DB_HOST", "DB_USER", "DB_NAME"];
const missing = required.filter((name) => !process.env[name]);

if (missing.length > 0) {
  console.error(`Missing environment variables: ${missing.join(", ")}`);
  console.error("Create backend/.env using .env.example as a guide.");
  process.exit(1);
}

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: "utf8mb4",       // supports all characters (emoji, Sinhala, etc.) in resumes
  connectTimeout: 10000     // give up after 10 seconds instead of hanging
});

// Helper to check the connection when the server starts
async function testConnection() {
  const connection = await pool.getConnection();
  await connection.ping();
  connection.release();
}

module.exports = pool;
module.exports.testConnection = testConnection;