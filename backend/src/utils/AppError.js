/**
 * Operational application error with HTTP status code.
 */
class AppError extends Error {
  /**
   * @param {string} message Human-readable error message
   * @param {number} [statusCode=400] HTTP status code
   */
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
