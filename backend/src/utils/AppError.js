// An error that carries an HTTP status code and a safe, user-friendly message.
class AppError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = "AppError";
    this.status = status;
  }
}

module.exports = AppError;