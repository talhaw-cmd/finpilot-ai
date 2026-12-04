const test=require('node:test');
const assert=require('node:assert/strict');
const {compoundProjection,loanEmi,savingsTarget}=require('../src/utils/financialCalculations');
test('compound projection handles zero rate and monthly contributions',()=>{const r=compoundProjection({principalMinor:10000,monthlyContributionMinor:1000,annualRatePercent:0,years:1});assert.equal(r.months,12);assert.equal(r.investedMinor,22000);assert.equal(r.projectedMinor,22000);});
test('compound projection rejects fractional money values',()=>{assert.throws(()=>compoundProjection({principalMinor:1.5,annualRatePercent:5,years:1}));});
test('loan EMI zero interest divides principal evenly',()=>{const r=loanEmi({principalMinor:120000,annualRatePercent:0,termMonths:12});assert.equal(r.monthlyPaymentMinor,10000);assert.equal(r.totalInterestMinor,0);});
test('loan EMI returns positive interest for positive rate',()=>{const r=loanEmi({principalMinor:100000,annualRatePercent:12,termMonths:12});assert.ok(r.totalInterestMinor>0);});
test('savings target rounds monthly amount up',()=>{assert.deepEqual(savingsTarget({targetMinor:1000,currentSavedMinor:1,months:3}),{remainingMinor:999,requiredMonthlySavingMinor:333});});
test('savings target rejects invalid duration',()=>{assert.throws(()=>savingsTarget({targetMinor:1000,months:0}));});
