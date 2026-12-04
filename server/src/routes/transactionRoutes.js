const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const { authenticate } = require('../middleware/auth');
const { apply, removeTransaction } = require('../services/ledgerService');
const { getOwned, listOwned, updateOwned } = require('../services/firestoreService');
const { createTransaction, genericPatch } = require('../validators/schemas');
const validate = require('../middleware/validate');
const { badRequest } = require('../utils/errors');
router.use(authenticate);
router.post('/', validate(createTransaction), asyncHandler(async (req,res) => {
  const data = { ...req.body, occurredAt: new Date(req.body.occurredAt) };
  const result = await apply(req.user.uid, data, null, req.get('Idempotency-Key'));
  res.status(result.replayed ? 200 : 201).json({ success:true, data:result });
}));
router.get('/', asyncHandler(async (req,res) => res.json({ success:true, ...await listOwned('transactions', req.user.uid, req.query) })));
router.get('/:id', asyncHandler(async (req,res) => res.json({ success:true, data:await getOwned('transactions',req.user.uid,req.params.id) })));
router.patch('/:id', validate(genericPatch), asyncHandler(async (req,res) => {
  const allowed = new Set(['description','categoryId','tags']);
  const patch = {};
  for (const [key,value] of Object.entries(req.body || {})) { if (!allowed.has(key)) throw badRequest(`Field '${key}' cannot be changed after posting. To correct amount/account/type, delete and recreate the transaction.`); if (key === 'description' && (typeof value !== 'string' || value.length > 300)) throw badRequest('description must be a string of at most 300 characters.'); if (key === 'categoryId' && (typeof value !== 'string' || value.length > 150)) throw badRequest('categoryId must be a valid ID.'); if (key === 'tags' && (!Array.isArray(value) || value.length > 10 || value.some(tag => typeof tag !== 'string' || tag.length > 30))) throw badRequest('tags must be an array of up to 10 short strings.'); patch[key] = value; }
  const existing = await getOwned('transactions',req.user.uid,req.params.id);
  if (patch.categoryId) { const category = await getOwned('categories',req.user.uid,patch.categoryId); if (existing.type !== 'transfer' && category.type !== existing.type) throw badRequest('Category type does not match transaction type.'); }
  res.json({success:true,data:await updateOwned('transactions',req.user.uid,req.params.id,patch)});
}));
router.delete('/:id', asyncHandler(async (req,res) => res.json({ success:true, data:await removeTransaction(req.user.uid,req.params.id) })));
module.exports = router;
