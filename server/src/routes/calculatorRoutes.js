const router=require('express').Router();
const {authenticate}=require('../middleware/auth');
const asyncHandler=require('../utils/asyncHandler');
const {badRequest}=require('../utils/errors');
const calc=require('../utils/financialCalculations');
function currency(value){const c=value||'PKR';if(typeof c!=='string'||!/^[A-Z]{3}$/.test(c))throw badRequest('currency must be a 3-letter uppercase code.');return c;}
router.use(authenticate);
router.post('/compound-interest',asyncHandler(async(req,res)=>{const p=req.body||{};res.json({success:true,data:{currency:currency(p.currency),...calc.compoundProjection(p),assumptions:{compounding:'monthly',contributionTiming:'end of month',rateType:'fixed nominal annual rate',feesAndInflationIncluded:false}}});}));
router.post('/loan-emi',asyncHandler(async(req,res)=>{const p=req.body||{};res.json({success:true,data:{currency:currency(p.currency),principalMinor:p.principalMinor,termMonths:p.termMonths,...calc.loanEmi(p),assumptions:{fixedRate:true,feesAndTaxesExcluded:true}}});}));
router.post('/savings-target',asyncHandler(async(req,res)=>{const p=req.body||{};res.json({success:true,data:{currency:currency(p.currency),targetMinor:p.targetMinor,currentSavedMinor:p.currentSavedMinor||0,months:p.months,...calc.savingsTarget(p)}});}));
module.exports=router;
