const { env } = require("../config/env");
function pageSize(raw) {
  const n = Number(raw || env.defaultPageSize);
  return Number.isInteger(n) && n > 0 ? Math.min(n, env.maxPageSize) : env.defaultPageSize;
}
module.exports = { pageSize };
