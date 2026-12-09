import {
  CATEGORY_COLORS,
  formatCurrency,
  formatDate,
  formatMonthKeyLabel,
  getMonthKey,
  getRecentMonthKeys,
} from '../utils/formatters';

export const reportService = {
  buildMonthlyTrends(transactions, monthsCount = 6) {
    const keys = getRecentMonthKeys(monthsCount).reverse();
    return keys.map((monthKey) => {
      const monthTx = transactions.filter((t) => getMonthKey(t.date) === monthKey);
      const income = monthTx
        .filter((t) => t.type === 'income')
        .reduce((s, t) => s + Number(t.amount), 0);
      const expense = monthTx
        .filter((t) => t.type === 'expense')
        .reduce((s, t) => s + Number(t.amount), 0);
      const [y, m] = monthKey.split('-').map(Number);
      const label = new Date(y, m - 1, 1).toLocaleDateString('en-US', {
        month: 'short',
        year: '2-digit',
      });
      return {
        monthKey,
        label,
        income,
        expense,
        savings: Math.max(0, income - expense),
        net: income - expense,
      };
    });
  },

  buildWeeklyBreakdown(transactions, selectedMonth) {
    const monthTx = transactions.filter((t) => getMonthKey(t.date) === selectedMonth);
    const weeks = [
      { label: 'Week 1 (1–7)', income: 0, expense: 0, net: 0 },
      { label: 'Week 2 (8–14)', income: 0, expense: 0, net: 0 },
      { label: 'Week 3 (15–21)', income: 0, expense: 0, net: 0 },
      { label: 'Week 4 (22–31)', income: 0, expense: 0, net: 0 },
    ];

    monthTx.forEach((t) => {
      const day = new Date(t.date).getDate();
      const idx = day <= 7 ? 0 : day <= 14 ? 1 : day <= 21 ? 2 : 3;
      if (t.type === 'income') {
        weeks[idx].income += Number(t.amount);
      } else {
        weeks[idx].expense += Number(t.amount);
      }
      weeks[idx].net = weeks[idx].income - weeks[idx].expense;
    });

    return weeks;
  },

  buildCategoryBreakdown(transactions, selectedMonth) {
    const monthExpenses = transactions.filter(
      (t) => t.type === 'expense' && getMonthKey(t.date) === selectedMonth
    );
    const totals = {};
    monthExpenses.forEach((t) => {
      totals[t.category] = (totals[t.category] || 0) + Number(t.amount);
    });
    const grandTotal = Object.values(totals).reduce((s, v) => s + v, 0);

    return Object.entries(totals)
      .map(([name, value]) => ({
        name,
        value,
        percentage: grandTotal > 0 ? Math.round((value / grandTotal) * 100) : 0,
        color: CATEGORY_COLORS[name] || '#64748B',
      }))
      .sort((a, b) => b.value - a.value);
  },

  async exportCsv() {
    const response = await (await import('./api')).default.get('/reports/transactions.csv', { responseType: 'blob' });
    const url = URL.createObjectURL(response.data); const a = document.createElement('a');
    a.href = url; a.download = 'finsight-transactions.csv'; a.click(); URL.revokeObjectURL(url);
  },

  async exportPdf() {
    const response = await (await import('./api')).default.get('/reports/summary.pdf', { responseType: 'blob' });
    const url = URL.createObjectURL(response.data); const a = document.createElement('a');
    a.href = url; a.download = 'finsight-summary.pdf'; a.click(); URL.revokeObjectURL(url);
  },
};
