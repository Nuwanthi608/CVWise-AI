const multer = require("multer");
const AppError = require("../utils/AppError");

const DB_UNAVAILABLE_CODES = [
  "ECONNREFUSED",
  "ETIMEDOUT",
  "PROTOCOL_CONNECTION_LOST",
  "ER_ACCESS_DENIED_ERROR",
  "ER_BAD_DB_ERROR"
];

// Central error handler: every error ends up here and becomes a clean JSON response.
// Internal details (stack traces, SQL, credentials) are never sent to the client.
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let status = 500;
  let message = "Something went wrong on the server.";

  if (err instanceof AppError) {
    status = err.status;
    message = err.message;
  } else if (err instanceof multer.MulterError) {
    status = 400;
    if (err.code === "LIMIT_FILE_SIZE") {
      status = 413;
      message = "The PDF is too large. Maximum size is 5 MB.";
    } else if (err.code === "LIMIT_UNEXPECTED_FILE") {
      message = "Upload one PDF using the form field name 'resume'.";
    } else {
      message = "File upload failed. Please try again.";
    }
  } else if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON in request body.";
  } else if (err.type === "entity.too.large") {
    status = 413;
    message = "Request body is too large.";
  } else if (DB_UNAVAILABLE_CODES.includes(err.code)) {
    status = 503;
    message = "The database is currently unavailable. Please try again later.";
  }

  if (status >= 500) {
    console.error("Server error:", err.code || "", err.message);
  }

  res.status(status).json({ success: false, message });
}

module.exports = errorHandler;