class AppError extends Error {
  constructor(statusCode, message, code = "APP_ERROR", details = undefined) {
    super(message); this.statusCode = statusCode; this.code = code; this.details = details;
    Error.captureStackTrace?.(this, this.constructor);
  }
}
const badRequest = (m, d) => new AppError(400, m, "BAD_REQUEST", d);
const unauthorized = (m = "Authentication required.") => new AppError(401, m, "UNAUTHORIZED");
const forbidden = (m = "You are not allowed to perform this action.") => new AppError(403, m, "FORBIDDEN");
const notFound = (m = "Resource not found.") => new AppError(404, m, "NOT_FOUND");
const conflict = (m = "Resource conflict.") => new AppError(409, m, "CONFLICT");
module.exports = { AppError, badRequest, unauthorized, forbidden, notFound, conflict };
