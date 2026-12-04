const router = require("express").Router();
const asyncHandler = require("../utils/asyncHandler");
const { getDb, admin } = require("../config/firebase");
const { authenticate } = require("../middleware/auth");
const { badRequest } = require("../utils/errors");
router.use(authenticate);
router.get("/", asyncHandler(async(req,res)=>{
 const snap=await getDb().collection("financialProfiles").doc(req.user.uid).get();
 res.json({success:true,data:snap.exists?snap.data():null});
}));
router.put("/", asyncHandler(async(req,res)=>{
 const allowed=["monthlyIncomeMinor","employmentType","householdSize","country","preferredCurrency","riskTolerance","financialPriorities"];
 const patch={};
 for(const k of allowed) if(req.body?.[k]!==undefined) patch[k]=req.body[k];
 if(patch.monthlyIncomeMinor!==undefined && (!Number.isSafeInteger(patch.monthlyIncomeMinor)||patch.monthlyIncomeMinor<0)) throw badRequest("monthlyIncomeMinor must be non-negative integer minor units.");
 if(patch.preferredCurrency && !/^[A-Z]{3}$/.test(patch.preferredCurrency)) throw badRequest("Invalid currency code.");
 if(patch.householdSize!==undefined&&(!Number.isSafeInteger(patch.householdSize)||patch.householdSize<1||patch.householdSize>100))throw badRequest("householdSize must be an integer from 1 to 100.");
 if(patch.employmentType!==undefined&&(typeof patch.employmentType!=="string"||patch.employmentType.length>50))throw badRequest("employmentType is too long.");
 if(patch.riskTolerance!==undefined&&!["low","medium","high","unknown"].includes(patch.riskTolerance))throw badRequest("riskTolerance must be low, medium, high or unknown.");
 if(patch.financialPriorities!==undefined&&(!Array.isArray(patch.financialPriorities)||patch.financialPriorities.length>10||patch.financialPriorities.some(x=>typeof x!=="string"||x.length>60)))throw badRequest("financialPriorities must be an array of up to 10 short strings.");
 await getDb().collection("financialProfiles").doc(req.user.uid).set({...patch,updatedAt:admin.firestore.FieldValue.serverTimestamp()},{merge:true});
 res.json({success:true,message:"Financial profile saved.",data:patch});
}));
module.exports=router;
