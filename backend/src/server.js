require("dotenv").config(); // load .env before anything reads process.env

const app = require("./app");
const { testConnection } = require("./config/db");

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await testConnection();
    console.log("Database connected");
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`CVWise AI server running on port ${PORT}`);
  });
}

start();