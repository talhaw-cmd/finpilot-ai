const router = require("express").Router();
const asyncHandler = require("../utils/asyncHandler");
const { getAuth, getDb, admin } = require("../config/firebase");
const { authenticate } = require("../middleware/auth");
const { badRequest } = require("../utils/errors");
router.get("/me", authenticate, asyncHandler(async (req,res) => {
  const ref = getDb().collection("users").doc(req.user.uid);
  const snap = await ref.get();
  if (!snap.exists) await ref.set({ uid:req.user.uid, email:req.user.email, role:"user", plan:"free", status:"active", createdAt:admin.firestore.FieldValue.serverTimestamp(), updatedAt:admin.firestore.FieldValue.serverTimestamp() }, {merge:true});
  res.json({success:true,data:{uid:req.user.uid,email:req.user.email,emailVerified:req.user.emailVerified,role:req.user.role,plan:req.user.plan}});
}));
router.post("/sync-profile", authenticate, asyncHandler(async (req,res) => {
  const allowed = ["displayName","photoURL","country","preferredCurrency","timezone"];
  const patch = {};
  for (const key of allowed) if (req.body?.[key] !== undefined) patch[key] = req.body[key];
  if (patch.displayName && String(patch.displayName).length > 80) throw badRequest("displayName is too long.");
  const ref = getDb().collection("users").doc(req.user.uid);
  await ref.set({uid:req.user.uid,email:req.user.email,...patch,updatedAt:admin.firestore.FieldValue.serverTimestamp()},{merge:true});
  res.json({success:true,message:"Profile synchronized."});
}));
router.post("/revoke-sessions", authenticate, asyncHandler(async (req,res) => {
  await getAuth().revokeRefreshTokens(req.user.uid);
  res.json({success:true,message:"Refresh tokens revoked. Sign in again on your devices."});
}));
module.exports = router;
