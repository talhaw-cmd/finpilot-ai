const router=require("express").Router();
const asyncHandler=require("../utils/asyncHandler");
const {authenticate,requireVerifiedEmail}=require("../middleware/auth");
const {aiLimiter}=require("../middleware/rateLimiters");
const {answer}=require("../services/aiService");
const {getDb,admin}=require("../config/firebase");
const {badRequest}=require("../utils/errors");
router.use(authenticate,requireVerifiedEmail,aiLimiter);
router.post("/chat",asyncHandler(async(req,res)=>{
 const message=String(req.body?.message||"").trim();
 if(!message) throw badRequest("message is required.");
 const uid=req.user.uid, db=getDb();
 const conversationId=req.body?.conversationId;
 let conversationRef;
 if(conversationId){
  if(typeof conversationId!=='string'||conversationId.length>150||conversationId.includes('/'))throw badRequest('Invalid conversationId.');
  conversationRef=db.collection("aiConversations").doc(conversationId);
  const snap=await conversationRef.get();
  if(!snap.exists||snap.data().userId!==uid) throw badRequest("Conversation not found.");
 } else {
  conversationRef=db.collection("aiConversations").doc();
  await conversationRef.set({userId:uid,title:message.slice(0,70),createdAt:admin.firestore.FieldValue.serverTimestamp(),updatedAt:admin.firestore.FieldValue.serverTimestamp()});
 }
 const [profile,txSnap,goalSnap]=await Promise.all([
  db.collection("financialProfiles").doc(uid).get(),
  db.collection("transactions").where("userId","==",uid).orderBy("occurredAt","desc").limit(100).get(),
  db.collection("financialGoals").where("userId","==",uid).limit(30).get()
 ]);
 const tx=txSnap.docs.map(d=>d.data());
 const context={profile:profile.exists?profile.data():{},recentTransactions:tx.map(t=>({type:t.type,amountMinor:t.amountMinor,currency:t.currency,categoryId:t.categoryId,occurredAt:t.occurredAt?.toDate?.()?.toISOString?.()||null})),goals:goalSnap.docs.map(d=>({name:d.data().name,targetMinor:d.data().targetMinor,savedMinor:d.data().savedMinor||0,currency:d.data().currency}))};
 const response=await answer(message,context);
 const messages=conversationRef.collection("messages");
 const batch=db.batch();
 const userMsg=messages.doc(), assistantMsg=messages.doc();
 batch.set(userMsg,{role:"user",content:message,createdAt:admin.firestore.FieldValue.serverTimestamp()});
 batch.set(assistantMsg,{role:"assistant",content:response,createdAt:admin.firestore.FieldValue.serverTimestamp()});
 batch.update(conversationRef,{updatedAt:admin.firestore.FieldValue.serverTimestamp()});
 await batch.commit();
 res.json({success:true,data:{conversationId:conversationRef.id,message:response}});
}));
router.get("/conversations",asyncHandler(async(req,res)=>{
 const snap=await getDb().collection("aiConversations").where("userId","==",req.user.uid).orderBy("updatedAt","desc").limit(50).get();
 res.json({success:true,data:snap.docs.map(d=>({id:d.id,...d.data()}))});
}));
router.get("/conversations/:id/messages",asyncHandler(async(req,res)=>{
 const ref=getDb().collection("aiConversations").doc(req.params.id), snap=await ref.get();
 if(!snap.exists||snap.data().userId!==req.user.uid) throw badRequest("Conversation not found.");
 const messages=await ref.collection("messages").orderBy("createdAt","asc").limit(200).get();
 res.json({success:true,data:messages.docs.map(d=>({id:d.id,...d.data()}))});
}));
module.exports=router;
