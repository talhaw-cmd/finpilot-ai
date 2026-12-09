import { useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  PieChart,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import {
  formatCurrency,
  formatMonthKeyLabel,
  getMonthKey,
} from '../utils/formatters';
import BudgetModal from '../components/budgets/BudgetModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';

export default function BudgetsPage() {
  const {
    budgets,
    transactions,
    selectedMonth,
    currency,
    addBudget,
    updateBudget,
    deleteBudget,
  } = useFinance();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const monthBudgets = useMemo(() => {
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
        const remaining = b.limit - spent;
        const pct = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
        const status =
          pct >= 100 ? 'exceeded' : pct >= 80 ? 'warning' : 'healthy';
        return { ...b, spent, remaining, pct, status };
      })
      .sort((a, b) => b.pct - a.pct);
  }, [budgets, transactions, selectedMonth]);

  const overview = useMemo(() => {
    const totalLimit = monthBudgets.reduce((s, b) => s + b.limit, 0);
    const totalSpent = monthBudgets.reduce((s, b) => s + b.spent, 0);
    const alertCount = monthBudgets.filter((b) => b.pct >= 80).length;
    return {
      totalLimit,
      totalSpent,
      remaining: totalLimit - totalSpent,
      overallPct: totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0,
      alertCount,
    };
  }, [monthBudgets]);

  const handleSave = async (payload) => {
    if (editingBudget) {
      await updateBudget(editingBudget.id, payload);
    } else {
      await addBudget(payload);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Budgets
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Category spending limits and threshold alerts for {formatMonthKeyLabel(selectedMonth)}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingBudget(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-[#0B1528] text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Budget</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Monthly Budget</p>
          <p className="mt-1 font-mono-nums text-lg font-bold text-slate-900 dark:text-white">
            {formatCurrency(overview.totalLimit, currency)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Spent in Budgeted Categories</p>
          <p className="mt-1 font-mono-nums text-lg font-bold text-slate-900 dark:text-white">
            {formatCurrency(overview.totalSpent, currency)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Remaining Allowance</p>
          <p
            className={`mt-1 font-mono-nums text-lg font-bold ${
              overview.remaining >= 0
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {formatCurrency(overview.remaining, currency, { showSign: true })}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Threshold Alerts</p>
          <p className="mt-1 font-mono-nums text-lg font-bold text-slate-900 dark:text-white">
            {overview.alertCount} {overview.alertCount === 1 ? 'category' : 'categories'}
          </p>
        </div>
      </div>

      {/* Category Budget Cards */}
      {monthBudgets.length === 0 ? (
        <EmptyState
          icon={PieChart}
          title="No budgets configured for this month"
          description={`Create category spending caps for ${formatMonthKeyLabel(
            selectedMonth
          )} to track limits and receive early overspending warnings.`}
          actionLabel="Create First Budget"
          onAction={() => {
            setEditingBudget(null);
            setModalOpen(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {monthBudgets.map((b) => {
            const isOver = b.status === 'exceeded';
            const isWarn = b.status === 'warning';

            return (
              <div
                key={b.id}
                className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                      {b.category}
                    </h2>
                    <div className="mt-1 flex items-center gap-1.5 text-xs">
                      {isOver ? (
                        <>
                          <AlertCircle className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                          <span className="font-medium text-red-600 dark:text-red-400">
                            Limit Exceeded ({b.pct}%)
                          </span>
                        </>
                      ) : isWarn ? (
                        <>
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          <span className="font-medium text-amber-600 dark:text-amber-400">
                            Approaching Limit ({b.pct}%)
                          </span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span className="font-medium text-emerald-700 dark:text-emerald-400">
                            On Track ({b.pct}%)
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBudget(b);
                        setModalOpen(true);
                      }}
                      aria-label={`Edit ${b.category} budget`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(b)}
                      aria-label={`Delete ${b.category} budget`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isOver
                          ? 'bg-red-600'
                          : isWarn
                          ? 'bg-amber-500'
                          : 'bg-emerald-600'
                      }`}
                      style={{ width: `${Math.min(100, b.pct)}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">Spent: </span>
                    <span className="font-mono-nums font-semibold text-slate-900 dark:text-white">
                      {formatCurrency(b.spent, currency)}
                    </span>
                    <span className="text-slate-400"> / {formatCurrency(b.limit, currency)}</span>
                  </div>
                  <div className="font-mono-nums font-medium">
                    {b.remaining >= 0 ? (
                      <span className="text-slate-600 dark:text-slate-300">
                        {formatCurrency(b.remaining, currency)} left
                      </span>
                    ) : (
                      <span className="text-red-600 dark:text-red-400">
                        {formatCurrency(Math.abs(b.remaining), currency)} over
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <BudgetModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingBudget(null);
        }}
        onSave={handleSave}
        selectedMonth={selectedMonth}
        initialData={editingBudget}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteBudget(deleteTarget.id);
        }}
        title="Delete Budget"
        description={`Remove the monthly limit for "${deleteTarget?.category}"? Your recorded transactions will not be affected.`}
      />
    </div>
  );
}
