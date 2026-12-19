const AppError = require("../utils/AppError");

// Makes sure :id in the URL is a positive whole number before it reaches the database.
module.exports = (req, res, next) => {
  if (!/^\d+$/.test(req.params.id) || Number(req.params.id) < 1) {
    return next(new AppError("Invalid review ID. It must be a positive whole number.", 400));
  }
  req.reviewId = Number(req.params.id);
  next();
};