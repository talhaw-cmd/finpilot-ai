const rateLimit = require("express-rate-limit");
const { env } = require("../config/env");
const globalLimiter = rateLimit({ windowMs: env.globalRateLimitWindowMs, limit: env.globalRateLimitMax, standardHeaders: "draft-7", legacyHeaders: false, message: { success: false, error: { code: "RATE_LIMITED", message: "Too many requests. Try again later." } } });
const aiLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: env.aiRateLimitMax, keyGenerator: req => req.user.uid, standardHeaders: "draft-7", legacyHeaders: false });
module.exports = { globalLimiter, aiLimiter };
