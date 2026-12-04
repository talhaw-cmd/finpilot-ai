const express = require('express');
const { createResourceController } = require('../controllers/resourceController');
const validate = require('../middleware/validate');
const { createAccount, createTransaction, createBudget, createGoal, createAsset, createLiability, createHolding, genericPatch } = require('../validators/schemas');
function resourceRouter(name, schema) {
  const router = express.Router();
  const c = createResourceController(name);
  router.route('/').post(schema ? validate(schema) : (_req,_res,next)=>next(), c.create).get(c.list);
  router.route('/:id').get(c.get).patch(validate(genericPatch),c.update).delete(c.remove);
  return router;
}
module.exports = { resourceRouter, createAccount, createTransaction, createBudget, createGoal, createAsset, createLiability, createHolding };
