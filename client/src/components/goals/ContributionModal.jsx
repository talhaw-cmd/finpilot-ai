import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import { formatCurrency } from '../../utils/formatters';

export default function ContributionModal({ isOpen, onClose, goal, currency, onContribute }) {
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setAmount('');
      setError('');
    }
  }, [isOpen]);

  if (!goal) return null;

  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError('Enter a valid contribution greater than zero.');
      return;
    }

    setSaving(true);
    try {
      await onContribute(goal.id, parsed);
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to add contribution.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Goal Contribution"
      subtitle={goal.title}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
          <span className="text-slate-500 dark:text-slate-400">Remaining to Target</span>
          <span className="font-mono-nums font-semibold text-slate-900 dark:text-white">
            {formatCurrency(remaining, currency)}
          </span>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="contrib-amount"
            className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Contribution Amount (PKR)
          </label>
          <input
            id="contrib-amount"
            type="number"
            min="1"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="e.g. 15000"
            className="w-full px-3 py-2 text-sm font-mono-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            {[5000, 10000, 25000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmount(String(preset))}
                className="px-2.5 py-1 text-xs font-mono-nums rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                +{formatCurrency(preset, currency)}
              </button>
            ))}
          </div>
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
            className="px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Adding...' : 'Add Funds'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
