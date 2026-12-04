const router=require("express").Router();
const asyncHandler=require("../utils/asyncHandler");
const {authenticate}=require("../middleware/auth");
const {getDb,admin}=require("../config/firebase");
const {notFound,forbidden}=require("../utils/errors");
router.use(authenticate);
router.get("/",asyncHandler(async(req,res)=>{
 const snap=await getDb().collection("notifications").where("userId","==",req.user.uid).orderBy("createdAt","desc").limit(50).get();
 res.json({success:true,data:snap.docs.map(d=>({id:d.id,...d.data()}))});
}));
router.patch("/:id/read",asyncHandler(async(req,res)=>{
 const ref=getDb().collection("notifications").doc(req.params.id),snap=await ref.get();
 if(!snap.exists) throw notFound();
 if(snap.data().userId!==req.user.uid) throw forbidden();
 await ref.update({isRead:true,updatedAt:admin.firestore.FieldValue.serverTimestamp()});
 res.json({success:true,message:"Notification marked as read."});
}));
module.exports=router;
