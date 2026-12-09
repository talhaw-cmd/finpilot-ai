import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import { EXPENSE_CATEGORIES, formatMonthKeyLabel } from '../../utils/formatters';

export default function BudgetModal({
  isOpen,
  onClose,
  onSave,
  selectedMonth,
  initialData = null,
}) {
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [limit, setLimit] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setCategory(initialData.category);
      setLimit(String(initialData.limit));
    } else {
      setCategory(EXPENSE_CATEGORIES[0]);
      setLimit('');
    }
    setError('');
  }, [isOpen, initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const parsedLimit = Number(limit);
    if (!Number.isFinite(parsedLimit) || parsedLimit <= 0) {
      setError('Please enter a monthly budget limit greater than zero.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        category,
        limit: parsedLimit,
        month: initialData?.month || selectedMonth,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to save budget.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Monthly Budget' : 'Create Category Budget'}
      subtitle={`Active period: ${formatMonthKeyLabel(initialData?.month || selectedMonth)}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="bdg-category"
            className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Expense Category
          </label>
          <select
            id="bdg-category"
            value={category}
            disabled={Boolean(initialData)}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="bdg-limit"
            className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Monthly Spending Limit (PKR)
          </label>
          <input
            id="bdg-limit"
            type="number"
            min="1"
            step="any"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            placeholder="e.g. 20000"
            className="w-full px-3 py-2 text-sm font-mono-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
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
            {saving ? 'Saving...' : initialData ? 'Update Budget' : 'Create Budget'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
