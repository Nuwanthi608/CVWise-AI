
const express = require("express");
const cors = require("cors");

const pool = require("./config/db");

const app = express();

app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "CVWise AI Backend is running!"
  });
});

// Test database connection
app.get("/api/health", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 AS result");

    res.status(200).json({
      success: true,
      message: "Database connected successfully!",
      database: rows[0].result
    });

  } catch (error) {
    console.error("Database error:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed"
    });
  }
});

module.exports = app;
