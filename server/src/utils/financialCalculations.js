const { badRequest } = require('./errors');
function minor(value, field) {
  if (!Number.isSafeInteger(value) || value < 0) throw badRequest(`${field} must be a non-negative safe integer in minor units.`);
  return value;
}
function percent(value, field) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1000) throw badRequest(`${field} must be between 0 and 1000.`);
  return value;
}
function compoundProjection({ principalMinor, monthlyContributionMinor = 0, annualRatePercent, years }) {
  minor(principalMinor, 'principalMinor'); minor(monthlyContributionMinor, 'monthlyContributionMinor'); percent(annualRatePercent, 'annualRatePercent');
  if (typeof years !== 'number' || !Number.isFinite(years) || years <= 0 || years > 100) throw badRequest('years must be greater than 0 and no more than 100.');
  const months = Math.round(years * 12), monthlyRate = annualRatePercent / 1200;
  let value = principalMinor;
  for (let i = 0; i < months; i++) value = value * (1 + monthlyRate) + monthlyContributionMinor;
  const invested = principalMinor + monthlyContributionMinor * months;
  if (!Number.isFinite(value) || !Number.isSafeInteger(Math.round(value)) || !Number.isSafeInteger(invested)) throw badRequest('Projection exceeds safe integer range.');
  return { months, investedMinor: invested, projectedMinor: Math.round(value), growthMinor: Math.round(value - invested) };
}
function loanEmi({ principalMinor, annualRatePercent, termMonths }) {
  minor(principalMinor, 'principalMinor'); percent(annualRatePercent, 'annualRatePercent');
  if (!Number.isSafeInteger(termMonths) || termMonths < 1 || termMonths > 600) throw badRequest('termMonths must be an integer between 1 and 600.');
  const rate = annualRatePercent / 1200;
  const payment = rate === 0 ? principalMinor / termMonths : principalMinor * rate / (1 - Math.pow(1 + rate, -termMonths));
  const total = payment * termMonths;
  if (!Number.isFinite(total) || !Number.isSafeInteger(Math.round(total))) throw badRequest('Loan calculation exceeds safe integer range.');
  return { monthlyPaymentMinor: Math.round(payment), totalPaymentMinor: Math.round(total), totalInterestMinor: Math.round(total - principalMinor) };
}
function savingsTarget({ targetMinor, currentSavedMinor = 0, months }) {
  minor(targetMinor, 'targetMinor'); minor(currentSavedMinor, 'currentSavedMinor');
  if (targetMinor <= 0 || currentSavedMinor > targetMinor) throw badRequest('Target must be positive and current savings cannot exceed target.');
  if (!Number.isSafeInteger(months) || months < 1 || months > 1200) throw badRequest('months must be an integer between 1 and 1200.');
  return { remainingMinor: targetMinor - currentSavedMinor, requiredMonthlySavingMinor: Math.ceil((targetMinor - currentSavedMinor) / months) };
}
module.exports = { compoundProjection, loanEmi, savingsTarget };
