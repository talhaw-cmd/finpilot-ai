const express=require('express');
const {authenticate}=require('../middleware/auth');
const {resourceRouter,createAccount,createBudget,createAsset,createLiability,createHolding}=require('./resourceRoutes');
const {getDb}=require('../config/firebase');
const asyncHandler=require('../utils/asyncHandler');
const {badRequest}=require('../utils/errors');
const router=express.Router();
router.use('/accounts',authenticate,resourceRouter('financialAccounts',createAccount));
router.use('/budgets',authenticate,resourceRouter('budgets',createBudget));
router.use('/assets',authenticate,resourceRouter('assets',createAsset));
router.use('/liabilities',authenticate,resourceRouter('liabilities',createLiability));
router.use('/investment-holdings',authenticate,resourceRouter('investmentHoldings',createHolding));
router.get('/budgets/:id/usage',authenticate,asyncHandler(async(req,res)=>{
 const db=getDb(), ref=db.collection('budgets').doc(req.params.id), snap=await ref.get();
 if(!snap.exists||snap.data().userId!==req.user.uid) throw badRequest('Budget not found.');
 const b=snap.data(), [year,month]=b.month.split('-').map(Number), start=new Date(Date.UTC(year,month-1,1)), end=new Date(Date.UTC(year,month,1));
 let query=db.collection('transactions').where('userId','==',req.user.uid).where('type','==','expense').where('currency','==',b.currency||'PKR').where('occurredAt','>=',start).where('occurredAt','<',end); if(b.categoryId) query=query.where('categoryId','==',b.categoryId); const tx=await query.get();
 const spentMinor=tx.docs.reduce((n,d)=>n+d.data().amountMinor,0); if(!Number.isSafeInteger(spentMinor))throw badRequest('Budget total exceeds safe integer range.');
 res.json({success:true,data:{budgetId:req.params.id,limitMinor:b.amountMinor,spentMinor,remainingMinor:b.amountMinor-spentMinor,usageBps:b.amountMinor?Math.round(spentMinor/b.amountMinor*10000):null,overBudget:spentMinor>b.amountMinor}});
}));
router.get('/categories',authenticate,asyncHandler(async(req,res)=>{
 const snap=await getDb().collection('categories').where('userId','==',req.user.uid).orderBy('name').get();
 res.json({success:true,data:snap.docs.map(d=>({id:d.id,...d.data()}))});
}));
router.post('/categories',authenticate,asyncHandler(async(req,res)=>{
 const {name,type}=req.body||{}; if(typeof name!=='string'||!name.trim()||name.length>60||!['income','expense'].includes(type)) throw badRequest('name and valid income/expense type are required.');
 const ref=getDb().collection('categories').doc(); await ref.create({userId:req.user.uid,name:name.trim(),type,createdAt:require('../config/firebase').admin.firestore.FieldValue.serverTimestamp()}); res.status(201).json({success:true,data:{id:ref.id,name:name.trim(),type}});
}));
router.delete('/categories/:id',authenticate,asyncHandler(async(req,res)=>{
 const db=getDb(), ref=db.collection('categories').doc(req.params.id), snap=await ref.get(); if(!snap.exists||snap.data().userId!==req.user.uid) throw badRequest('Category not found.');
 const [transactions,budgets]=await Promise.all([db.collection('transactions').where('userId','==',req.user.uid).where('categoryId','==',req.params.id).limit(1).get(),db.collection('budgets').where('userId','==',req.user.uid).where('categoryId','==',req.params.id).limit(1).get()]);
 if(!transactions.empty||!budgets.empty)throw require('../utils/errors').conflict('Category is in use. Remove its references before deleting it.');
 await ref.delete(); res.json({success:true,data:{id:req.params.id,deleted:true}});
}));
module.exports=router;
