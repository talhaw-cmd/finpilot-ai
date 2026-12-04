const router=require("express").Router();
const asyncHandler=require("../utils/asyncHandler");
const {authenticate}=require("../middleware/auth");
const {getDb}=require("../config/firebase");
const PDFDocument=require("pdfkit");
const {env}=require("../config/env");
const {badRequest}=require("../utils/errors");
router.use(authenticate);
router.get("/transactions.csv",asyncHandler(async(req,res)=>{
 const snap=await getDb().collection("transactions").where("userId","==",req.user.uid).orderBy("occurredAt","desc").limit(env.maxReportRows).get();
 const rows=[["id","type","amountMinor","currency","description","occurredAt"],...snap.docs.map(d=>{const x=d.data();return [d.id,x.type,x.amountMinor,x.currency||"PKR",x.description||"",x.occurredAt?.toDate?.()?.toISOString?.()||x.occurredAt||""]})];
 const csv=rows.map(row=>row.map(v=>{let value=String(v??"");if(/^[\s\u0000-\u001f]*[=+@-]/.test(value))value="\'"+value;return `"${value.replace(/"/g,'""')}"`;}).join(",")).join("\r\n");
 if(snap.size===env.maxReportRows)res.setHeader("X-Export-May-Be-Truncated","true");
 res.setHeader("Content-Type","text/csv; charset=utf-8");res.setHeader("Content-Disposition",'attachment; filename="finpilot-transactions.csv"');res.send(csv);
}));
router.get("/summary.pdf",asyncHandler(async(req,res)=>{
 const snap=await getDb().collection("transactions").where("userId","==",req.user.uid).orderBy("occurredAt","desc").limit(500).get();
 const docs=snap.docs.map(d=>d.data());
 const totals = {};
 for (const x of docs) { const c=x.currency||"PKR"; totals[c] ||= {income:0,expense:0}; if(x.type==="income")totals[c].income+=x.amountMinor||0; if(x.type==="expense")totals[c].expense+=x.amountMinor||0; }
 for (const values of Object.values(totals)) if(!Number.isSafeInteger(values.income)||!Number.isSafeInteger(values.expense))throw badRequest("Report total exceeds safe integer range.");
 res.setHeader("Content-Type","application/pdf");res.setHeader("Content-Disposition",'attachment; filename="finpilot-summary.pdf"');
 const pdf=new PDFDocument({margin:50});pdf.pipe(res);
 pdf.fontSize(22).text("FinPilot AI — Financial Summary");pdf.moveDown();
 pdf.fontSize(11).text(`Generated: ${new Date().toISOString()}`);pdf.moveDown();
 pdf.fontSize(14).text(`Transactions included: ${docs.length}`);
 for (const [currency, totalsForCurrency] of Object.entries(totals)) { pdf.text(`${currency} — Income: ${totalsForCurrency.income} minor units`); pdf.text(`${currency} — Expenses: ${totalsForCurrency.expense} minor units`); pdf.text(`${currency} — Net cash flow: ${totalsForCurrency.income-totalsForCurrency.expense} minor units`); }
 pdf.moveDown().fontSize(9).text("Amounts are stored in integer minor units (e.g. paisa for PKR). This report is informational and not tax or investment advice.");
 pdf.end();
}));
module.exports=router;
