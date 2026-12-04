const { badRequest } = require("./errors");
// Money is represented as integer minor units (paisa/cents), never JS decimal currency.
function assertMinorUnits(value, field = "amountMinor") {
  if (!Number.isSafeInteger(value) || value < 0) throw badRequest(`${field} must be a non-negative safe integer in minor units.`);
  return value;
}
function sumMinorUnits(values) {
  const total = values.reduce((a, b) => a + assertMinorUnits(b), 0);
  if (!Number.isSafeInteger(total)) throw badRequest("Money total exceeds safe integer range.");
  return total;
}
module.exports = { assertMinorUnits, sumMinorUnits };
