// Wraps an async route handler so any error goes to the central error handler,
// which removes the need for try/catch in every controller.
module.exports = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};