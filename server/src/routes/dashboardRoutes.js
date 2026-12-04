const router=require("express").Router();
const asyncHandler=require("../utils/asyncHandler");
const {authenticate}=require("../middleware/auth");
const {getDb}=require("../config/firebase");
router.use(authenticate);
router.get("/",asyncHandler(async(req,res)=>{
 const db=getDb(), uid=req.user.uid;
 const [txSnap,accountsSnap,budgetsSnap,goalsSnap,assetsSnap,liabilitiesSnap,holdingsSnap,profileSnap,settingsSnap]=await Promise.all([
  db.collection("transactions").where("userId","==",uid).orderBy("occurredAt","desc").limit(1000).get(),
  db.collection("financialAccounts").where("userId","==",uid).get(),
  db.collection("budgets").where("userId","==",uid).get(),
  db.collection("financialGoals").where("userId","==",uid).get(),
  db.collection("assets").where("userId","==",uid).get(),
  db.collection("liabilities").where("userId","==",uid).get(),
  db.collection("investmentHoldings").where("userId","==",uid).get(),
  db.collection("financialProfiles").doc(uid).get(),
  db.collection("userSettings").doc(uid).get()
 ]);
 const currency=(profileSnap.exists&&profileSnap.data().preferredCurrency)||(settingsSnap.exists&&settingsSnap.data().currency)||req.user.profile?.preferredCurrency||"PKR";
 const tx=txSnap.docs.map(d=>d.data()).filter(x=>(x.currency||"PKR")===currency);
 const sum=(a)=>{const total=a.reduce((n,x)=>n+(Number.isSafeInteger(x.amountMinor)?x.amountMinor:0),0);if(!Number.isSafeInteger(total))throw require("../utils/errors").badRequest("Dashboard total exceeds safe integer range.");return total;};
 const income=sum(tx.filter(x=>x.type==="income")), expense=sum(tx.filter(x=>x.type==="expense"));
 const accountBalances=sum(accountsSnap.docs.filter(d=>(d.data().currency||"PKR")===currency).map(d=>({amountMinor:Number.isSafeInteger(d.data().balanceMinor)?d.data().balanceMinor:Number(d.data().openingBalanceMinor||0)})));
 const assets=sum(assetsSnap.docs.filter(d=>(d.data().currency||"PKR")===currency).map(d=>({amountMinor:d.data().valueMinor||0})));
 const liabilities=sum(liabilitiesSnap.docs.filter(d=>(d.data().currency||"PKR")===currency).map(d=>({amountMinor:d.data().outstandingMinor||0})));
 const holdings=sum(holdingsSnap.docs.filter(d=>(d.data().currency||"PKR")===currency).map(d=>({amountMinor:d.data().currentValueMinor||0})));
 const goals=goalsSnap.docs.map(d=>d.data()).filter(g=>(g.currency||"PKR")===currency);
 const netWorth=accountBalances+assets+holdings-liabilities; if(!Number.isSafeInteger(netWorth))throw require("../utils/errors").badRequest("Net worth exceeds safe integer range.");
 res.json({success:true,data:{
  currency,transactionCount:tx.length,incomeMinor:income,expenseMinor:expense,
  netCashFlowMinor:income-expense,savingsRateBps:income?Math.round(((income-expense)/income)*10000):null,
  accountsBalanceMinor:accountBalances,assetsMinor:assets,investmentHoldingsMinor:holdings,liabilitiesMinor:liabilities,netWorthMinor:netWorth,
  budgetsCount:budgetsSnap.size,goalsCount:goals.length,aggregation:{transactionWindow:"latest 1,000 records",isComplete:txSnap.size<1000},goalsProgress:goals.map(g=>({name:g.name,targetMinor:g.targetMinor,savedMinor:g.savedMinor||g.initialSavedMinor||0}))
 }});
}));
module.exports=router;
