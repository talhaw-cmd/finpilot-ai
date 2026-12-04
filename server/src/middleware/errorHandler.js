const { env } = require("../config/env");
function notFoundRoute(req, _res, next) { next(Object.assign(new Error(`Route ${req.method} ${req.originalUrl} not found.`), { statusCode: 404, code: "ROUTE_NOT_FOUND" })); }
function errorHandler(err, req, res, _next) {
  const candidateStatus = Number(err.statusCode || err.status);
  const status = Number.isInteger(candidateStatus) && candidateStatus >= 400 && candidateStatus <= 599 ? candidateStatus : 500;
  if (env.nodeEnv !== "test") console.error(JSON.stringify({
    level: "error", requestId: req.id || null, method: req.method, path: req.path,
    status, code: err.code || (status === 400 ? "INVALID_REQUEST" : "INTERNAL_ERROR"), message: status >= 500 ? "Internal server error" : err.message
  }));
  res.status(status).json({
    success: false,
    error: { code: err.code || (status === 400 ? "INVALID_REQUEST" : "INTERNAL_ERROR"), message: status >= 500 && env.nodeEnv === "production" ? "Internal server error." : err.message,
      ...(err.details ? { details: err.details } : {}) }
  });
}
module.exports = { notFoundRoute, errorHandler };
