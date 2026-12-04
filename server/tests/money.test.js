const test=require("node:test");
const assert=require("node:assert/strict");
const {assertMinorUnits,sumMinorUnits}=require("../src/utils/money");
test("money accepts safe non-negative integer minor units",()=>{assert.equal(assertMinorUnits(1200),1200);});
test("money rejects decimals and negative amounts",()=>{assert.throws(()=>assertMinorUnits(1.5));assert.throws(()=>assertMinorUnits(-1));});
test("sum preserves integer minor units",()=>{assert.equal(sumMinorUnits([100,250,50]),400);});
