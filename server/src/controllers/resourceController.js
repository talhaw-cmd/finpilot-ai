const asyncHandler = require("../utils/asyncHandler");
const store = require("../services/firestoreService");
const { badRequest } = require("../utils/errors");
function createResourceController(collectionName) {
  return {
    create: asyncHandler(async (req,res) => {
      const data = { ...req.body };
      if (collectionName === "financialAccounts") data.balanceMinor = data.openingBalanceMinor || 0;
      if (collectionName === "budgets" && data.categoryId) {
        const category = await store.getOwned("categories", req.user.uid, data.categoryId);
        if (category.type !== "expense") throw badRequest("Budgets can only use expense categories.");
      }
      if (collectionName === "transactions") {
        data.occurredAt = new Date(data.occurredAt);
        if (data.type === "transfer" && data.accountId === data.destinationAccountId) throw badRequest("Source and destination accounts must be different.");
        await store.getOwned("financialAccounts", req.user.uid, data.accountId);
        if (data.destinationAccountId) await store.getOwned("financialAccounts", req.user.uid, data.destinationAccountId);
      }
      const result = await store.createOwned(collectionName, req.user.uid, data, req.get("Idempotency-Key"));
      res.status(result.replayed ? 200 : 201).json({ success:true, data:result });
    }),
    list: asyncHandler(async (req,res) => res.json({ success:true, ...await store.listOwned(collectionName,req.user.uid,req.query) })),
    get: asyncHandler(async (req,res) => res.json({success:true,data:await store.getOwned(collectionName,req.user.uid,req.params.id)})),
    update: asyncHandler(async (req,res) => {
      const patch = {};
      const fieldsByCollection = {
        financialAccounts: ["name", "institution", "last4", "allowOverdraft"],
        budgets: ["name", "categoryId", "amountMinor"],
        assets: ["name", "category", "valueMinor", "notes"],
        liabilities: ["name", "category", "outstandingMinor", "interestRateBps", "dueDate", "notes"],
        investmentHoldings: ["name", "quantity", "currentValueMinor", "notes", "ticker"],
        financialGoals: ["name", "targetDate", "notes"]
      };
      const allowed = new Set(fieldsByCollection[collectionName] || []);
      for (const [k,v] of Object.entries(req.body || {})) {
        if (!allowed.has(k)) throw badRequest(`Field '${k}' cannot be updated for this resource.`);
        patch[k] = v;
      }
      if (collectionName === "budgets" && patch.categoryId) {
        const category = await store.getOwned("categories", req.user.uid, patch.categoryId);
        if (category.type !== "expense") throw badRequest("Budgets can only use expense categories.");
      }
      for (const key of ["amountMinor", "valueMinor", "outstandingMinor", "currentValueMinor"]) {
        if (patch[key] !== undefined && (!Number.isSafeInteger(patch[key]) || patch[key] < 0)) throw badRequest(`${key} must be a non-negative integer in minor units.`);
      }
      if (patch.targetDate !== undefined && (typeof patch.targetDate !== "string" || !/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(patch.targetDate))) throw badRequest("targetDate must be a valid ISO date/date-time string.");
      if (patch.dueDate !== undefined && (typeof patch.dueDate !== "string" || !/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(patch.dueDate))) throw badRequest("dueDate must be a valid ISO date/date-time string.");
      if (patch.name !== undefined && (typeof patch.name !== "string" || !patch.name.trim() || patch.name.length > 100)) throw badRequest("name must be a non-empty string of at most 100 characters.");
      if (patch.allowOverdraft !== undefined && typeof patch.allowOverdraft !== "boolean") throw badRequest("allowOverdraft must be boolean.");
      if (patch.last4 !== undefined && !/^\d{4}$/.test(patch.last4)) throw badRequest("last4 must contain exactly four digits.");
      if (patch.institution !== undefined && (typeof patch.institution !== "string" || patch.institution.length > 100)) throw badRequest("institution is too long.");
      if (patch.category !== undefined && typeof patch.category !== "string") throw badRequest("category must be a string.");
      if (collectionName === "assets" && patch.category !== undefined && !["property","vehicle","cash","business","other"].includes(patch.category)) throw badRequest("Invalid asset category.");
      if (collectionName === "liabilities" && patch.category !== undefined && !["loan","credit_card","mortgage","personal_debt","other"].includes(patch.category)) throw badRequest("Invalid liability category.");
      if (patch.categoryId !== undefined && (typeof patch.categoryId !== "string" || patch.categoryId.length > 150)) throw badRequest("categoryId is invalid.");
      if (patch.month !== undefined && !/^\d{4}-(0[1-9]|1[0-2])$/.test(patch.month)) throw badRequest("month must use YYYY-MM format.");
      if (patch.interestRateBps !== undefined && (!Number.isSafeInteger(patch.interestRateBps) || patch.interestRateBps < 0 || patch.interestRateBps > 100000)) throw badRequest("interestRateBps is invalid.");
      if (patch.quantity !== undefined && (typeof patch.quantity !== "number" || !Number.isFinite(patch.quantity) || patch.quantity <= 0)) throw badRequest("quantity must be a positive finite number.");
      if (patch.notes !== undefined && (typeof patch.notes !== "string" || patch.notes.length > 500)) throw badRequest("notes must be at most 500 characters.");
      if (patch.ticker !== undefined && (typeof patch.ticker !== "string" || patch.ticker.length > 20)) throw badRequest("ticker is too long.");
      res.json({success:true,data:await store.updateOwned(collectionName,req.user.uid,req.params.id,patch)});
    }),
    remove: asyncHandler(async (req,res) => {
      if (collectionName === "financialAccounts") {
        const db = require("../config/firebase").getDb();
        const linked = await db.collection("transactions").where("userId", "==", req.user.uid).where("accountId", "==", req.params.id).limit(1).get();
        const linkedDestination = await db.collection("transactions").where("userId", "==", req.user.uid).where("destinationAccountId", "==", req.params.id).limit(1).get();
        if (!linked.empty || !linkedDestination.empty) throw require("../utils/errors").conflict("Account has linked transactions. Delete the linked transactions first if you really intend to remove this account.");
      }
      res.json({success:true,data:await store.deleteOwned(collectionName,req.user.uid,req.params.id)});
    })
  };
}
module.exports = { createResourceController };
