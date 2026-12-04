const { badRequest } = require('../utils/errors');
module.exports = schema => (req, _res, next) => {
  const result = schema.safeParse({ body: req.body, query: req.query, params: req.params });
  if (!result.success) return next(badRequest('Request validation failed.', result.error.flatten()));
  req.validated = result.data;
  if (result.data.body !== undefined) req.body = result.data.body;
  next();
};
