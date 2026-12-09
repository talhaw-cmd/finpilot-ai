export const CURRENCIES = {
  PKR: { code: 'PKR', symbol: 'Rs.', label: 'Pakistani Rupee (Rs.)', rateFromPKR: 1 },
  USD: { code: 'USD', symbol: '$', label: 'US Dollar ($)', rateFromPKR: 0.0036 },
  EUR: { code: 'EUR', symbol: '€', label: 'Euro (€)', rateFromPKR: 0.0033 },
  GBP: { code: 'GBP', symbol: '£', label: 'British Pound (£)', rateFromPKR: 0.0028 },
  AED: { code: 'AED', symbol: 'AED ', label: 'UAE Dirham (AED)', rateFromPKR: 0.0132 },
};

export const EXPENSE_CATEGORIES = [
  'Housing & Rent',
  'Food & Dining',
  'Groceries',
  'Transportation',
  'Utilities & Bills',
  'Healthcare',
  'Education',
  'Shopping & Lifestyle',
  'Entertainment',
  'Subscriptions',
  'Other',
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance & Consulting',
  'Investments & Dividends',
  'Rental Income',
  'Bonus & Stipend',
  'Other Income',
];

export const PAYMENT_METHODS = [
  'Bank Transfer',
  'Debit Card',
  'Credit Card',
  'Cash',
  'Mobile Wallet (JazzCash / Easypaisa)',
  'SadaPay / NayaPay',
];

export const CATEGORY_COLORS = {
  'Housing & Rent': '#0F172A',
  'Food & Dining': '#059669',
  'Groceries': '#0D9488',
  'Transportation': '#3B82F6',
  'Utilities & Bills': '#D97706',
  'Healthcare': '#E11D48',
  'Education': '#6366F1',
  'Shopping & Lifestyle': '#8B5CF6',
  'Entertainment': '#EC4899',
  'Subscriptions': '#64748B',
  'Other': '#94A3B8',
};

/**
 * Formats an amount stored in base PKR into the selected display currency.
 */
export function formatCurrency(amountInPKR, currencyCode = 'PKR', options = {}) {
  const { compact = false, showSign = false } = options;
  const currency = CURRENCIES[currencyCode] || CURRENCIES.PKR;
  const converted = Number(amountInPKR || 0) * currency.rateFromPKR;
  const absVal = Math.abs(converted);

  let formattedNumber;
  if (compact && absVal >= 1000000) {
    formattedNumber = `${(absVal / 1000000).toFixed(1)}M`;
  } else if (compact && absVal >= 1000) {
    formattedNumber = `${(absVal / 1000).toFixed(1)}k`;
  } else {
    formattedNumber = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: currencyCode === 'PKR' ? 0 : 2,
      maximumFractionDigits: currencyCode === 'PKR' ? 0 : 2,
    }).format(absVal);
  }

  const signPrefix = converted < 0 ? '-' : showSign && converted > 0 ? '+' : '';
  const space = currency.code === 'PKR' ? ' ' : '';
  return `${signPrefix}${currency.symbol}${space}${formattedNumber}`;
}

export function formatDate(dateString, formatType = 'medium') {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;

  if (formatType === 'short') {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  if (formatType === 'monthYear') {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getMonthKey(dateInput = new Date()) {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function formatMonthKeyLabel(monthKey) {
  if (!monthKey) return '';
  const [year, month] = monthKey.split('-').map(Number);
  const d = new Date(year, month - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function getRecentMonthKeys(count = 6, baseDate = new Date()) {
  const keys = [];
  for (let i = 0; i < count; i += 1) {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth() - i, 1);
    keys.push(getMonthKey(d));
  }
  return keys;
}

export function evaluatePasswordStrength(password = '') {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (!password) {
    return { score: 0, label: 'Enter a password', tone: 'neutral' };
  }
  if (score <= 1) {
    return { score: 1, label: 'Weak — add numbers and uppercase letters', tone: 'danger' };
  }
  if (score === 2) {
    return { score: 2, label: 'Fair — add a symbol for better security', tone: 'warning' };
  }
  if (score === 3) {
    return { score: 3, label: 'Good — strong enough for personal accounts', tone: 'emerald' };
  }
  return { score: 4, label: 'Strong password', tone: 'emerald' };
}
