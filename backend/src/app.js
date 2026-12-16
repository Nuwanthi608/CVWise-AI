const express = require("express");
const cors = require("cors");

const pool = require("./config/db");

const app = express();

// Only the Vite dev frontend may call this API from a browser
app.use(cors({
  origin: "http://localhost:5173"
}));

// Parse JSON bodies, with a size limit to protect the server
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({
    message: "CVWise AI Backend is running!"
  });
});

// Health check: confirms the server and the database are both working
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

// Unknown route -> JSON 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found."
  });
});

// Central error handler -> JSON errors, no stack traces leaked
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON in request body."
    });
  }

  console.error("Server error:", err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.status && err.status < 500 ? err.message : "Something went wrong on the server."
  });
});

module.exports = app;