const router=require('express').Router();
const crypto=require('node:crypto');
const asyncHandler=require('../utils/asyncHandler');
const {authenticate}=require('../middleware/auth');
const {getDb,admin}=require('../config/firebase');
const {createResourceController}=require('../controllers/resourceController');
const validate=require('../middleware/validate');
const {createGoal}=require('../validators/schemas');
const {badRequest,notFound,forbidden,conflict}=require('../utils/errors');
const c=createResourceController('financialGoals');
router.use(authenticate);
router.post('/',validate(createGoal),c.create);
router.get('/',c.list);
router.get('/:id',c.get);
router.patch('/:id',c.update);
router.delete('/:id',c.remove);
router.post('/:id/contributions',asyncHandler(async(req,res)=>{
 const amount=req.body?.amountMinor;
 if(!Number.isSafeInteger(amount)||amount<=0) throw badRequest('amountMinor must be a positive integer in minor units.');
 const uid=req.user.uid, db=getDb(), goalRef=db.collection('financialGoals').doc(req.params.id), contributionRef=db.collection('goalContributions').doc();
 const key=req.get('Idempotency-Key');
 if(key&&(key.length<8||key.length>128))throw badRequest('Idempotency-Key must be 8–128 characters.');
 const idemRef=key?db.collection('idempotencyKeys').doc(crypto.createHash('sha256').update(`${uid}:goal:${req.params.id}:${key}`).digest('hex')):null;
 const payloadHash=crypto.createHash('sha256').update(JSON.stringify({goalId:req.params.id,amountMinor:amount})).digest('hex');
 const result=await db.runTransaction(async tx=>{
  if(idemRef){const idem=await tx.get(idemRef);if(idem.exists){if(idem.data().payloadHash!==payloadHash)throw conflict('Idempotency-Key was used with a different contribution.');const previous=await tx.get(db.collection('goalContributions').doc(idem.data().resourceId));if(previous.exists)return {contributionId:previous.id,...previous.data(),replayed:true};throw conflict('Idempotency-Key was already consumed. Use a new key.');}}
  const fresh=await tx.get(goalRef);if(!fresh.exists)throw notFound('Goal not found.');if(fresh.data().userId!==uid)throw forbidden();
  const data=fresh.data(),saved=(data.savedMinor??data.initialSavedMinor??0)+amount;
  if(!Number.isSafeInteger(saved))throw badRequest('Goal balance exceeds safe range.');
  const record={userId:uid,goalId:req.params.id,amountMinor:amount,currency:data.currency||'PKR',createdAt:admin.firestore.FieldValue.serverTimestamp()};
  tx.update(goalRef,{savedMinor:saved,updatedAt:admin.firestore.FieldValue.serverTimestamp()});
  tx.create(contributionRef,record);
  if(idemRef)tx.create(idemRef,{userId:uid,resourceId:contributionRef.id,payloadHash,createdAt:admin.firestore.FieldValue.serverTimestamp()});
  return {contributionId:contributionRef.id,...record,savedMinor:saved,targetMinor:data.targetMinor};
 });
 res.status(result.replayed?200:201).json({success:true,data:result});
}));
module.exports=router;
