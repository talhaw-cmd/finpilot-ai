import { useMemo, useState } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { reportService } from '../services/reportService';
import { formatCurrency, formatMonthKeyLabel } from '../utils/formatters';
import MonthlyTrendBarChart from '../components/charts/MonthlyTrendBarChart';
import SavingsTrendChart from '../components/charts/SavingsTrendChart';
import CategoryDonutChart from '../components/charts/CategoryDonutChart';

export default function ReportsPage() {
  const { user } = useAuth();
  const {
    transactions,
    budgets,
    goals,
    selectedMonth,
    currency,
    summary,
    addToast,
  } = useFinance();

  const [timeframe, setTimeframe] = useState('monthly');

  const trendData = useMemo(() => {
    if (timeframe === 'weekly') {
      return reportService.buildWeeklyBreakdown(transactions, selectedMonth);
    }
    return reportService.buildMonthlyTrends(transactions, 6);
  }, [transactions, selectedMonth, timeframe]);

  const categoryBreakdown = useMemo(
    () => reportService.buildCategoryBreakdown(transactions, selectedMonth),
    [transactions, selectedMonth]
  );

  const handleDownloadPdf = async () => {
    try { await reportService.exportPdf({
      transactions,
      budgets,
      goals,
      selectedMonth,
      currency,
      user,
    }); addToast('PDF financial report downloaded.'); } catch (error) { addToast(error.message || 'PDF export failed.', 'danger'); }
  };

  const handleDownloadCsv = async () => {
    try { await reportService.exportCsv({
      transactions,
      selectedMonth,
      currency,
    }); addToast('CSV transaction ledger exported.'); } catch (error) { addToast(error.message || 'CSV export failed.', 'danger'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Reports & Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Performance indicators, cashflow trends, and downloadable financial statements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setTimeframe('monthly')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                timeframe === 'monthly'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Monthly (6M)
            </button>
            <button
              type="button"
              onClick={() => setTimeframe('weekly')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                timeframe === 'weekly'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Weekly ({formatMonthKeyLabel(selectedMonth).split(' ')[0]})
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#0B1528] text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Report (PDF)</span>
          </button>
        </div>
      </div>

      {/* Monthly Performance Strip */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {formatMonthKeyLabel(selectedMonth)} Income
          </p>
          <p className="mt-1 font-mono-nums text-lg font-bold text-emerald-700 dark:text-emerald-400">
            {formatCurrency(summary.monthlyIncome, currency)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {formatMonthKeyLabel(selectedMonth)} Expenses
          </p>
          <p className="mt-1 font-mono-nums text-lg font-bold text-slate-900 dark:text-white">
            {formatCurrency(summary.monthlyExpenses, currency)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Net Surplus</p>
          <p
            className={`mt-1 font-mono-nums text-lg font-bold ${
              summary.monthlyNet >= 0
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {formatCurrency(summary.monthlyNet, currency, { showSign: true })}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Savings Rate</p>
          <p className="mt-1 font-mono-nums text-lg font-bold text-slate-900 dark:text-white">
            {summary.savingsRate.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1">
            Income vs Expense Comparison
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
            {timeframe === 'monthly'
              ? 'Comparative cashflows across the last 6 months'
              : `Weekly breakdown for ${formatMonthKeyLabel(selectedMonth)}`}
          </p>
          <MonthlyTrendBarChart data={trendData} currency={currency} />
        </div>

        <div className="lg:col-span-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1">
            Savings Trend
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
            Net positive cash retained per period
          </p>
          <SavingsTrendChart data={trendData} currency={currency} />
        </div>
      </div>

      {/* Category Analysis Table + Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1">
            Category Distribution
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
            Expense allocation for {formatMonthKeyLabel(selectedMonth)}
          </p>
          <CategoryDonutChart data={categoryBreakdown} currency={currency} />
        </div>

        <div className="lg:col-span-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Category Expense Table
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ranked outflow share for {formatMonthKeyLabel(selectedMonth)}
            </p>
          </div>
          {categoryBreakdown.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No expense entries for this month.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-6 font-medium">Category</th>
                  <th className="py-3 px-4 font-medium text-right">Share</th>
                  <th className="py-3 px-6 font-medium text-right">Total Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {categoryBreakdown.map((item) => (
                  <tr key={item.name}>
                    <td className="py-3 px-6 font-medium text-slate-800 dark:text-slate-200">
                      {item.name}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-nums text-xs text-slate-500 dark:text-slate-400">
                      {item.percentage}%
                    </td>
                    <td className="py-3 px-6 text-right font-mono-nums font-semibold text-slate-900 dark:text-white">
                      {formatCurrency(item.value, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
