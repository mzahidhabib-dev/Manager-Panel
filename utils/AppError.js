// utils/AppError.js
export default class AppError extends Error {
  /**
   * AppError: operated/expected errors in app flow
   * @param {string} message
   * @param {number} statusCode
   */
  constructor(message, statusCode = 500) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.isOperational = true; // used by error handler to distinguish unexpected errors
    Error.captureStackTrace(this, this.constructor);
  }
}

