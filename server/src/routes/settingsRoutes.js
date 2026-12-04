const router=require("express").Router();
const asyncHandler=require("../utils/asyncHandler");
const {authenticate}=require("../middleware/auth");
const {getDb,admin}=require("../config/firebase");
const {badRequest}=require("../utils/errors");
router.use(authenticate);
router.get("/",asyncHandler(async(req,res)=>{
 const snap=await getDb().collection("userSettings").doc(req.user.uid).get();
 res.json({success:true,data:snap.exists?snap.data():{currency:"PKR",locale:"en-PK",notifications:{email:true,inApp:true}}});
}));
router.put("/",asyncHandler(async(req,res)=>{
 const b=req.body||{}, patch={};
 if(b.currency!==undefined){if(!/^[A-Z]{3}$/.test(b.currency)) throw badRequest("currency must be a 3-letter ISO code.");patch.currency=b.currency;}
 if(b.locale!==undefined){if(typeof b.locale!=="string"||b.locale.length>20) throw badRequest("Invalid locale.");patch.locale=b.locale;}
 if(b.notifications!==undefined){if(typeof b.notifications!=="object"||Array.isArray(b.notifications)) throw badRequest("notifications must be an object.");if (b.notifications.email !== undefined && typeof b.notifications.email !== "boolean") throw badRequest("notifications.email must be boolean."); if (b.notifications.inApp !== undefined && typeof b.notifications.inApp !== "boolean") throw badRequest("notifications.inApp must be boolean."); patch.notifications={email:b.notifications.email ?? true,inApp:b.notifications.inApp ?? true};}
 await getDb().collection("userSettings").doc(req.user.uid).set({...patch,updatedAt:admin.firestore.FieldValue.serverTimestamp()},{merge:true});
 res.json({success:true,data:patch});
}));
module.exports=router;
