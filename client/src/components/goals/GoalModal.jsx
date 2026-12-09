import { useEffect, useState } from 'react';
import Modal from '../common/Modal';



export default function GoalModal({ isOpen, onClose, onSave, initialData = null }) {
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setTitle(initialData.title);
      setTargetAmount(String(initialData.targetAmount));
      setCurrentAmount(String(initialData.currentAmount));
      setTargetDate(initialData.targetDate || '');
      setNotes(initialData.notes || '');
    } else {
      const future = new Date();
      future.setMonth(future.getMonth() + 6);
      setTitle('');
      setTargetAmount('');
      setCurrentAmount('0');
      setTargetDate(future.toISOString().slice(0, 10));
      setNotes('');
    }
    setError('');
  }, [isOpen, initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const target = Number(targetAmount);
    const current = Number(currentAmount || 0);

    if (!title.trim()) {
      setError('Please enter a goal title.');
      return;
    }
    if (!Number.isFinite(target) || target <= 0) {
      setError('Target amount must be greater than zero.');
      return;
    }
    if (!Number.isFinite(current) || current < 0) {
      setError('Current saved amount cannot be negative.');
      return;
    }
    if (!targetDate) {
      setError('Please pick a target date.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        targetAmount: target,
        currentAmount: current,
        targetDate,
        notes: notes.trim(),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to save goal.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Savings Goal' : 'Create Savings Goal'}
      subtitle="Track progress toward a dedicated financial milestone."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="goal-title"
            className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Goal Title
          </label>
          <input
            id="goal-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Emergency Reserve"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <div>
          <div>
            <label
              htmlFor="goal-date"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Target Date
            </label>
            <input
              id="goal-date"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="goal-target"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Target Amount (PKR)
            </label>
            <input
              id="goal-target"
              type="number"
              min="1"
              step="any"
              value={targetAmount}
              disabled={Boolean(initialData)}
              onChange={(e) => setTargetAmount(e.target.value)}
              placeholder="e.g. 500000"
              className="w-full px-3 py-2 text-sm font-mono-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label
              htmlFor="goal-current"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Initial / Current Saved (PKR)
            </label>
            <input
              id="goal-current"
              type="number"
              min="0"
              step="any"
              value={currentAmount}
              disabled={Boolean(initialData)}
              onChange={(e) => setCurrentAmount(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="goal-notes"
            className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Notes (Optional)
          </label>
          <input
            id="goal-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Purpose or monthly deposit plan"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <div className="pt-2 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B1528] text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : initialData ? 'Save Changes' : 'Create Goal'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
