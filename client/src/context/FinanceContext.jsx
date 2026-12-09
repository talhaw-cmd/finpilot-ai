import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { transactionService } from '../services/transactionService';
import { budgetService } from '../services/budgetService';
import { goalService } from '../services/goalService';
import { notificationService } from '../services/notificationService';
import api, { unwrap } from '../services/api';
import { formatCurrency, getMonthKey } from '../utils/formatters';
import { useAuth } from './AuthContext';

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const { user, updateProfile } = useAuth();

  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(() => getMonthKey(new Date()));
  const [toasts, setToasts] = useState([]);

  const currency = user?.currency || 'PKR';

  const addToast = useCallback((message, tone = 'success') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadFinanceData = useCallback(async () => {
    if (!user) { setTransactions([]); setBudgets([]); setGoals([]); setNotifications([]); setDashboardData(null); setLoading(false); return; }
    setLoading(true);
    try {
      const [txData, budgetData, goalData, noteData, dashboardResult] = await Promise.all([
        transactionService.getAll(), budgetService.getAll(), goalService.getAll(), notificationService.getAll(), api.get('/dashboard'),
      ]);
      setTransactions(txData); setBudgets(budgetData); setGoals(goalData); setNotifications(noteData); setDashboardData(unwrap(dashboardResult));
    } catch (error) { addToast(error.message || 'Could not load financial data.', 'danger'); }
    finally { setLoading(false); }
  }, [user, addToast]);

  useEffect(() => { loadFinanceData(); }, [loadFinanceData]);


  const addTransaction = async (payload) => {
    const created = await transactionService.create(payload);
    const updated = [created, ...transactions].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );
    setTransactions(updated);
    try { setDashboardData(unwrap(await api.get('/dashboard'))); } catch { /* transaction is already saved */ }
    addToast(`${created.type === 'income' ? 'Income' : 'Expense'} added successfully.`);
    return created;
  };

  const updateTransaction = async (id, payload) => {
    const updatedItem = await transactionService.update(id, payload);
    const updated = transactions
      .map((t) => (t.id === id ? updatedItem : t))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    setTransactions(updated);
    addToast('Transaction updated.');
    return updatedItem;
  };

  const deleteTransaction = async (id) => {
    await transactionService.remove(id);
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    try { setDashboardData(unwrap(await api.get('/dashboard'))); } catch { /* deletion is already saved */ }
    addToast('Transaction deleted.', 'info');
  };

  const addBudget = async (payload) => {
    const created = await budgetService.create(payload);
    setBudgets((prev) => [created, ...prev]);
    addToast(`Budget set for ${created.category}.`);
    return created;
  };

  const updateBudget = async (id, payload) => {
    const updatedItem = await budgetService.update(id, payload);
    setBudgets((prev) => prev.map((b) => (b.id === id ? updatedItem : b)));
    addToast('Budget limit updated.');
    return updatedItem;
  };

  const deleteBudget = async (id) => {
    await budgetService.remove(id);
    setBudgets((prev) => prev.filter((b) => b.id !== id));
    addToast('Budget removed.', 'info');
  };

  const addGoal = async (payload) => {
    const created = await goalService.create(payload);
    setGoals((prev) => [created, ...prev]);
    addToast(`Savings goal "${created.title}" created.`);
    return created;
  };

  const updateGoal = async (id, payload) => {
    const updatedItem = await goalService.update(id, payload);
    setGoals((prev) => prev.map((g) => (g.id === id ? updatedItem : g)));
    addToast('Savings goal updated.');
    return updatedItem;
  };

  const contributeToGoal = async (id, amount) => {
    const updatedItem = await goalService.addContribution(id, amount);
    setGoals((prev) => prev.map((g) => (g.id === id ? updatedItem : g)));



    addToast(`Added ${formatCurrency(amount, currency)} to ${updatedItem.title}.`);
    return updatedItem;
  };

  const deleteGoal = async (id) => {
    await goalService.remove(id);
    setGoals((prev) => prev.filter((g) => g.id !== id));
    addToast('Savings goal deleted.', 'info');
  };

  const markNotificationRead = async (id) => { setNotifications(await notificationService.markAsRead(id)); };

  const markAllNotificationsRead = async () => { setNotifications(await notificationService.markAllAsRead()); };


  const setCurrency = async (nextCurrency) => {
    await updateProfile({ currency: nextCurrency });
    addToast(`Display currency switched to ${nextCurrency}.`);
  };


  // Derived financial aggregates computed cleanly from live transactions & goals
  const summary = useMemo(() => {
    const allIncome = transactions
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + Number(t.amount), 0);
    const allExpenses = transactions
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + Number(t.amount), 0);

    const monthlyTx = transactions.filter((t) => getMonthKey(t.date) === selectedMonth);
    const monthlyIncome = monthlyTx
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + Number(t.amount), 0);
    const monthlyExpenses = monthlyTx
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + Number(t.amount), 0);

    const totalGoalSavings = goals.reduce((s, g) => s + Number(g.currentAmount), 0);

    return {
      totalBalance: Number.isSafeInteger(dashboardData?.accountsBalanceMinor) ? dashboardData.accountsBalanceMinor / 100 : allIncome - allExpenses,
      monthlyIncome,
      monthlyExpenses,
      monthlyNet: monthlyIncome - monthlyExpenses,
      totalSavings: totalGoalSavings,
      savingsRate:
        monthlyIncome > 0 ? ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100 : 0,
    };
  }, [transactions, goals, selectedMonth, dashboardData]);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        dashboardData,
        budgets,
        goals,
        notifications,
        unreadNotificationsCount,
        loading,
        selectedMonth,
        setSelectedMonth,
        currency,
        setCurrency,
        summary,
        toasts,
        addToast,
        dismissToast,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addBudget,
        updateBudget,
        deleteBudget,
        addGoal,
        updateGoal,
        contributeToGoal,
        deleteGoal,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used inside FinanceProvider');
  return ctx;
}
