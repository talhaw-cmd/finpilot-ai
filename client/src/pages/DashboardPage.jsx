import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Bot,
  Target,
  ChevronRight,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { aiService } from '../services/aiService';
import { reportService } from '../services/reportService';
import {
  formatCurrency,
  formatDate,
  formatMonthKeyLabel,
  getMonthKey,
  getRecentMonthKeys,
} from '../utils/formatters';
import IncomeExpenseChart from '../components/charts/IncomeExpenseChart';
import CategoryDonutChart from '../components/charts/CategoryDonutChart';
import TransactionModal from '../components/transactions/TransactionModal';
import { SkeletonCard } from '../components/common/SkeletonLoader';

function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardPage() {
  const { user } = useAuth();
  const {
    transactions,
    budgets,
    goals,
    loading,
    selectedMonth,
    setSelectedMonth,
    currency,
    summary,
    addTransaction,
  } = useFinance();

  const [txModalOpen, setTxModalOpen] = useState(false);

  const firstName = (user?.fullName || 'there').split(' ')[0];
  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const monthlyTrendData = useMemo(
    () => reportService.buildMonthlyTrends(transactions, 6),
    [transactions]
  );

  const categoryBreakdown = useMemo(
    () => reportService.buildCategoryBreakdown(transactions, selectedMonth),
    [transactions, selectedMonth]
  );

  const recentTransactions = useMemo(
    () => transactions.slice(0, 6),
    [transactions]
  );

  const budgetStatuses = useMemo(() => {
    return budgets
      .filter((b) => b.month === selectedMonth)
      .map((b) => {
        const spent = transactions
          .filter(
            (t) =>
              t.type === 'expense' &&
              t.category === b.category &&
              getMonthKey(t.date) === selectedMonth
          )
          .reduce((s, t) => s + Number(t.amount), 0);
        const pct = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
        return { ...b, spent, pct };
      })
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 4);
  }, [budgets, transactions, selectedMonth]);

  const topInsights = useMemo(
    () =>
      aiService.generateInsights({
        transactions,
        budgets,
        goals,
        selectedMonth,
        currency,
      }),
    [transactions, budgets, goals, selectedMonth, currency]
  );

  const monthOptions = getRecentMonthKeys(6);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Greeting & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {todayFormatted}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {getGreeting()}, {firstName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Select month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="sm:hidden px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
          >
            {monthOptions.map((m) => (
              <option key={m} value={m}>
                {formatMonthKeyLabel(m)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setTxModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B1528] text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Transaction</span>
          </button>

          <Link
            to="/advisor"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Bot className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Ask AI Advisor</span>
          </Link>

          <Link
            to="/goals"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Target className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            <span>Savings Goals</span>
          </Link>
        </div>
      </div>

      {/* Unified Financial Overview Strip */}
      <section
        aria-label="Financial Overview"
        className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800"
      >
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Balance
          </p>
          <p className="mt-2 font-mono-nums text-2xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(summary.totalBalance, currency)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Cumulative net cash across all records
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Monthly Income
          </p>
          <p className="mt-2 font-mono-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
            {formatCurrency(summary.monthlyIncome, currency)}
          </p>
          <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>{formatMonthKeyLabel(selectedMonth)} inflows</span>
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Monthly Expenses
          </p>
          <p className="mt-2 font-mono-nums text-2xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(summary.monthlyExpenses, currency)}
          </p>
          <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <ArrowDownRight className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
            <span>
              {summary.monthlyIncome > 0
                ? `${Math.round((summary.monthlyExpenses / summary.monthlyIncome) * 100)}% of income spent`
                : 'No inflows recorded'}
            </span>
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Goal Savings
          </p>
          <p className="mt-2 font-mono-nums text-2xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(summary.totalSavings, currency)}
          </p>
          <p className="mt-1.5 text-xs text-emerald-700 dark:text-emerald-400">
            {goals.length} active savings targets · {summary.savingsRate.toFixed(1)}% monthly surplus
          </p>
        </div>
      </section>

      {/* Primary Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Income vs Expenses
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Six-month cashflow trajectory
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" />
                Income
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-slate-600" />
                Expenses
              </span>
            </div>
          </div>
          <IncomeExpenseChart data={monthlyTrendData} currency={currency} />
        </div>

        <div className="lg:col-span-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Spending Breakdown
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {formatMonthKeyLabel(selectedMonth)} by category
              </p>
            </div>
            <Link
              to="/reports"
              className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
            >
              Full report
            </Link>
          </div>
          <CategoryDonutChart data={categoryBreakdown} currency={currency} />
        </div>
      </section>

      {/* Bottom Workspace Grid: Recent Transactions + Budgets / AI / Goals */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Transactions Table */}
        <div className="lg:col-span-7 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Recent Transactions
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest inflows and outflows across your accounts
              </p>
            </div>
            <Link
              to="/transactions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
            >
              <span>View all</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No transactions recorded yet. Add your first income or expense entry above.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-6 font-medium">Description</th>
                    <th className="py-3 px-4 font-medium">Date</th>
                    <th className="py-3 px-6 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {recentTransactions.map((tx) => (
                    <tr
                      key={tx.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-6">
                        <p className="font-medium text-slate-900 dark:text-slate-100 truncate max-w-[260px]">
                          {tx.description}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {tx.category} · {tx.paymentMethod}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatDate(tx.date, 'short')}
                      </td>
                      <td
                        className={`py-3.5 px-6 text-right font-mono-nums font-semibold whitespace-nowrap ${
                          tx.type === 'income'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatCurrency(tx.amount, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: AI Insight + Budget Health + Savings Preview */}
        <div className="lg:col-span-5 space-y-6">
          {/* AI Insight Preview */}
          <div className="rounded-xl bg-[#0B1528] text-white p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-emerald-400" />
                <h2 className="font-display text-base font-semibold">
                  AI Financial Insight
                </h2>
              </div>
              <Link
                to="/advisor"
                className="text-xs font-medium text-emerald-400 hover:underline whitespace-nowrap"
              >
                Open Advisor
              </Link>
            </div>
            {topInsights[0] && (
              <div className="mt-4 space-y-1.5">
                <p className="text-xs text-emerald-400 font-medium">
                  {topInsights[0].category}
                </p>
                <p className="text-sm font-semibold text-white">
                  {topInsights[0].title}
                </p>
                <p className="text-xs leading-relaxed text-slate-300">
                  {topInsights[0].detail}
                </p>
              </div>
            )}
          </div>

          {/* Budget Progress Overview */}
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Budget Progress
              </h2>
              <Link
                to="/budgets"
                className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
              >
                Manage
              </Link>
            </div>

            {budgetStatuses.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No category budgets set for {formatMonthKeyLabel(selectedMonth)}.
              </p>
            ) : (
              <div className="space-y-4">
                {budgetStatuses.map((b) => {
                  const isOver = b.pct >= 100;
                  const isWarn = b.pct >= 80 && b.pct < 100;
                  const barColor = isOver
                    ? 'bg-red-600'
                    : isWarn
                    ? 'bg-amber-500'
                    : 'bg-emerald-600';

                  return (
                    <div key={b.id}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          {isOver ? (
                            <AlertCircle className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                          ) : isWarn ? (
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          )}
                          <span>{b.category}</span>
                        </span>
                        <span className="font-mono-nums text-slate-600 dark:text-slate-300">
                          {formatCurrency(b.spent, currency)} / {formatCurrency(b.limit, currency)}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${barColor}`}
                          style={{ width: `${Math.min(100, b.pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Savings Goals Preview */}
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Savings Goals
              </h2>
              <Link
                to="/goals"
                className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
              >
                All goals
              </Link>
            </div>
            <div className="space-y-4">
              {goals.slice(0, 3).map((goal) => {
                const pct =
                  goal.targetAmount > 0
                    ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
                    : 0;
                return (
                  <div key={goal.id}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-800 dark:text-slate-200 truncate pr-2">
                        {goal.title}
                      </span>
                      <span className="font-mono-nums text-emerald-700 dark:text-emerald-400 font-semibold shrink-0">
                        {pct}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <TransactionModal
        isOpen={txModalOpen}
        onClose={() => setTxModalOpen(false)}
        onSave={addTransaction}
      />
    </div>
  );
}
