const { getAuth, getDb } = require("../config/firebase");
const { unauthorized, forbidden } = require("../utils/errors");
const asyncHandler = require("../utils/asyncHandler");

const authenticate = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) throw unauthorized("Send Firebase ID token as: Authorization: Bearer <token>.");
  const token = header.slice(7).trim();
  if (!token) throw unauthorized();
  const decoded = await getAuth().verifyIdToken(token, true);
  const userSnap = await getDb().collection("users").doc(decoded.uid).get();
  const profile = userSnap.exists ? userSnap.data() : {};
  if (profile.status === "suspended" || profile.status === "disabled") throw forbidden("This account is disabled.");
  req.user = {
    uid: decoded.uid, email: decoded.email || null, emailVerified: !!decoded.email_verified,
    role: profile.role || "user", plan: profile.plan || "free", profile
  };
  next();
});
function requireVerifiedEmail(req, _res, next) {
  if (!req.user?.emailVerified) return next(forbidden("Verify your email before using this feature."));
  next();
}
function requireRole(...roles) {
  return (req, _res, next) => roles.includes(req.user?.role) ? next() : next(forbidden());
}
module.exports = { authenticate, requireVerifiedEmail, requireRole };
