const express = require("express");
const cors = require("cors");

const pool = require("./config/db");
const reviewRoutes = require("./routes/reviewRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Allowed browser origins (comma separated). Defaults to the Vite dev server.
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map((o) => o.trim());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({ message: "CVWise AI Backend is running!" });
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
    res.status(500).json({ success: false, message: "Database connection failed" });
  }
});

app.use("/api/reviews", reviewRoutes);

// Unknown route -> JSON 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found." });
});

// Must be the last middleware
app.use(errorHandler);

module.exports = app;