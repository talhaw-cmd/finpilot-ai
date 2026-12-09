import { useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Target,
  CheckCircle2,
  PlusCircle,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import GoalModal from '../components/goals/GoalModal';
import ContributionModal from '../components/goals/ContributionModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';

export default function GoalsPage() {
  const {
    goals,
    currency,
    addGoal,
    updateGoal,
    contributeToGoal,
    deleteGoal,
  } = useFinance();

  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [contribGoal, setContribGoal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const summary = useMemo(() => {
    const totalSaved = goals.reduce((s, g) => s + Number(g.currentAmount), 0);
    const totalTarget = goals.reduce((s, g) => s + Number(g.targetAmount), 0);
    const completed = goals.filter((g) => g.currentAmount >= g.targetAmount).length;
    return {
      totalSaved,
      totalTarget,
      completed,
      active: goals.length - completed,
    };
  }, [goals]);

  const handleSave = async (payload) => {
    if (editingGoal) {
      await updateGoal(editingGoal.id, payload);
    } else {
      await addGoal(payload);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Savings Goals
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Allocate dedicated reserves and monitor milestone completion over time.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingGoal(null);
            setGoalModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-[#0B1528] text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Savings Goal</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Saved</p>
          <p className="mt-1 font-mono-nums text-lg font-bold text-emerald-700 dark:text-emerald-400">
            {formatCurrency(summary.totalSaved, currency)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Combined Targets</p>
          <p className="mt-1 font-mono-nums text-lg font-bold text-slate-900 dark:text-white">
            {formatCurrency(summary.totalTarget, currency)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">In Progress</p>
          <p className="mt-1 font-mono-nums text-lg font-bold text-slate-900 dark:text-white">
            {summary.active}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Completed Goals</p>
          <p className="mt-1 font-mono-nums text-lg font-bold text-emerald-700 dark:text-emerald-400">
            {summary.completed}
          </p>
        </div>
      </div>

      {goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No savings goals yet"
          description="Set a target amount and date for an emergency fund, equipment upgrade, or upcoming milestone."
          actionLabel="Create First Goal"
          onAction={() => {
            setEditingGoal(null);
            setGoalModalOpen(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {goals.map((goal) => {
            const pct =
              goal.targetAmount > 0
                ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
                : 0;
            const isCompleted = goal.currentAmount >= goal.targetAmount;
            const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);

            return (
              <div
                key={goal.id}
                className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {goal.category || 'Savings'} · Target {formatDate(goal.targetDate)}
                      </p>
                      <h2 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-white">
                        {goal.title}
                      </h2>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGoal(goal);
                          setGoalModalOpen(true);
                        }}
                        aria-label={`Edit ${goal.title}`}
                        className="p-1.5 rounded-md text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(goal)}
                        aria-label={`Delete ${goal.title}`}
                        className="p-1.5 rounded-md text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {goal.notes && (
                    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {goal.notes}
                    </p>
                  )}

                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="font-mono-nums font-bold text-slate-900 dark:text-white">
                        {formatCurrency(goal.currentAmount, currency)}
                        <span className="font-normal text-xs text-slate-500 dark:text-slate-400">
                          {' '}
                          of {formatCurrency(goal.targetAmount, currency)}
                        </span>
                      </span>
                      <span className="font-mono-nums text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        {pct}%
                      </span>
                    </div>

                    <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Goal Completed</span>
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-nums">
                      {formatCurrency(remaining, currency)} remaining
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => setContribGoal(goal)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Add Contribution</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <GoalModal
        isOpen={goalModalOpen}
        onClose={() => {
          setGoalModalOpen(false);
          setEditingGoal(null);
        }}
        onSave={handleSave}
        initialData={editingGoal}
      />

      <ContributionModal
        isOpen={Boolean(contribGoal)}
        onClose={() => setContribGoal(null)}
        goal={contribGoal}
        currency={currency}
        onContribute={contributeToGoal}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteGoal(deleteTarget.id);
        }}
        title="Delete Savings Goal"
        description={`Delete "${deleteTarget?.title}"? Any recorded transactions remain intact.`}
      />
    </div>
  );
}
