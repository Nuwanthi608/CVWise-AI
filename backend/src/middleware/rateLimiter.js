const { rateLimit } = require("express-rate-limit");

// Every review costs one AI call, so limit how often one client can submit.
// Default limit: 5 submissions per minute per IP address (change with RATE_LIMIT_MAX).
const reviewLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: Number(process.env.RATE_LIMIT_MAX) || 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many resume reviews. Please wait a minute and try again."
  }
});

module.exports = reviewLimiter;