
import {
  formatCurrency,
  formatMonthKeyLabel,
  getMonthKey,
} from '../utils/formatters';

import api, { unwrap } from './api';

const CHAT_HISTORY_KEY = 'finsight_ai_chats';

export const SUGGESTED_QUESTIONS = [
  'Analyze my monthly expenses.',
  'Where am I spending the most?',
  'How can I save more money?',
  'Compare my current month with last month.',
  'Give me a personalized budget recommendation.',
];

function summarizeMonth(transactions, monthKey) {
  const monthlyTx = transactions.filter(
    (t) => getMonthKey(t.date) === monthKey
  );

  const income = monthlyTx
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const expenses = monthlyTx
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const byCategory = {};

  monthlyTx
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      byCategory[t.category] =
        (byCategory[t.category] || 0) + Number(t.amount);
    });

  const sortedCategories = Object.entries(byCategory)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  return {
    income,
    expenses,
    netSavings: income - expenses,
    savingsRate:
      income > 0 ? ((income - expenses) / income) * 100 : 0,
    sortedCategories,
    count: monthlyTx.length,
  };
}

function buildSimulatedResponse(prompt, context) {
  const {
    transactions,
    budgets,
    goals,
    selectedMonth,
    currency,
  } = context;

  const q = prompt.toLowerCase();
  const fmt = (val) => formatCurrency(val, currency);

  const currentStats = summarizeMonth(transactions, selectedMonth);

  const [yr, mo] = selectedMonth.split('-').map(Number);

  const prevMonthDate = new Date(yr, mo - 2, 1);
  const prevMonthKey = getMonthKey(prevMonthDate);

  const prevStats = summarizeMonth(transactions, prevMonthKey);

  const monthLabel = formatMonthKeyLabel(selectedMonth);
  const prevMonthLabel = formatMonthKeyLabel(prevMonthKey);

  const topCat = currentStats.sortedCategories[0];
  const secondCat = currentStats.sortedCategories[1];

  const overBudgets = budgets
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

      return {
        ...b,
        spent,
        pct:
          b.limit > 0
            ? Math.round((spent / b.limit) * 100)
            : 0,
      };
    })
    .filter((b) => b.pct >= 80)
    .sort((a, b) => b.pct - a.pct);

  if (q.includes('compare') || q.includes('last month')) {
    const expDiff =
      currentStats.expenses - prevStats.expenses;

    const incDiff =
      currentStats.income - prevStats.income;

    const direction = expDiff <= 0 ? 'down' : 'up';

    return {
      summary: `Month-over-Month Comparison (${monthLabel} vs ${prevMonthLabel})`,
      body:
        `In ${monthLabel}, your recorded income is ${fmt(currentStats.income)} (${incDiff >= 0 ? '+' : '-'}${fmt(Math.abs(incDiff))} vs ${prevMonthLabel}) and total expenses are ${fmt(currentStats.expenses)}.\n\n` +
        `• Spending Change: Expenses are ${direction} by ${fmt(Math.abs(expDiff))} compared to ${prevMonthLabel} (${fmt(prevStats.expenses)}).\n` +
        `• Net Cash Surplus: ${fmt(currentStats.netSavings)} (${currentStats.savingsRate.toFixed(1)}% savings rate).\n` +
        `• Key Driver: ${topCat ? `${topCat.category} leads at ${fmt(topCat.amount)}` : 'No expense entries yet for this period'}.`,
    };
  }

  if (
    q.includes('most') ||
    q.includes('top') ||
    q.includes('highest')
  ) {
    const breakdown = currentStats.sortedCategories
      .slice(0, 4)
      .map(
        (c, i) =>
          `${i + 1}. ${c.category}: ${fmt(c.amount)} (${
            currentStats.expenses > 0
              ? (
                  (c.amount / currentStats.expenses) *
                  100
                ).toFixed(1)
              : 0
          }% of spending)`
      )
      .join('\n');

    return {
      summary: `Top Spending Categories — ${monthLabel}`,
      body:
        currentStats.sortedCategories.length > 0
          ? `Your highest expenditure in ${monthLabel} is ${topCat.category} at ${fmt(topCat.amount)}, followed by ${secondCat ? `${secondCat.category} (${fmt(secondCat.amount)})` : 'other discretionary items'}.\n\n${breakdown}\n\nTip: Trimming discretionary dining and lifestyle expenses by 12% would add roughly ${fmt((topCat.amount || 0) * 0.12)} directly to your monthly reserve.`
          : `There are no expense entries recorded for ${monthLabel} yet. Add transactions to see a category breakdown.`,
    };
  }

  if (q.includes('budget') || q.includes('recommend')) {
    const recommendedSave = Math.round(
      currentStats.income * 0.25
    );

    const needsCap = Math.round(
      currentStats.income * 0.5
    );

    const wantsCap = Math.round(
      currentStats.income * 0.25
    );

    const alertLine =
      overBudgets.length > 0
        ? `Immediate focus: ${overBudgets[0].category} is currently at ${overBudgets[0].pct}% of its ${fmt(overBudgets[0].limit)} cap.`
        : 'All active category budgets are currently within safe thresholds.';

    return {
      summary: `Personalized Budget Allocation Plan (${monthLabel})`,
      body:
        `Based on your ${monthLabel} income of ${fmt(currentStats.income)}, a 50/25/25 allocation keeps fixed obligations covered while accelerating savings:\n\n` +
        `• Essential Needs (50%): ${fmt(needsCap)} (Rent, Groceries, Utilities, Transport)\n` +
        `• Flexible Lifestyle (25%): ${fmt(wantsCap)} (Dining, Shopping, Subscriptions)\n` +
        `• Savings & Goals (25%): ${fmt(recommendedSave)} toward Emergency Reserve & Investments\n\n` +
        alertLine,
    };
  }

  if (
    q.includes('save') ||
    q.includes('saving') ||
    q.includes('goal')
  ) {
    const activeGoals = goals.filter(
      (g) => g.currentAmount < g.targetAmount
    );

    const nextGoal = activeGoals[0];

    const monthlyPotential = Math.max(
      0,
      Math.round(currentStats.netSavings)
    );

    return {
      summary: 'Actionable Savings Opportunities',
      body:
        `Your current net surplus for ${monthLabel} is ${fmt(monthlyPotential)} (${currentStats.savingsRate.toFixed(1)}% of income).\n\n` +
        `1. Automate Goal Transfers: Moving ${fmt(Math.round(monthlyPotential * 0.6))} on payday keeps lifestyle creep in check.\n` +
        `2. Audit Recurring Charges: Review Subscriptions and Food & Dining for 10–15% quick wins.\n` +
        (nextGoal
          ? `3. Priority Target: "${nextGoal.title}" needs ${fmt(nextGoal.targetAmount - nextGoal.currentAmount)} more to reach completion.`
          : '3. All tracked savings goals are currently funded!'),
    };
  }

  return {
    summary: `Monthly Expense Analysis — ${monthLabel}`,
    body:
      `Across ${currentStats.count} recorded transactions in ${monthLabel}, you earned ${fmt(currentStats.income)} and spent ${fmt(currentStats.expenses)}, leaving a net balance of ${fmt(currentStats.netSavings)}.\n\n` +
      (topCat
        ? `• Largest Category: ${topCat.category} (${fmt(topCat.amount)})\n`
        : '') +
      (overBudgets.length > 0
        ? `• Budget Watch: ${overBudgets.map((b) => `${b.category} (${b.pct}%)`).join(', ')}\n`
        : '• Budget Status: All categories are tracking under their monthly caps.\n') +
      `• Savings Efficiency: You retained ${currentStats.savingsRate.toFixed(1)}% of monthly inflows.`,
  };
}

export const aiService = {
  getSessions() {
    try {
      const raw = localStorage.getItem(CHAT_HISTORY_KEY);

      if (raw) {
        return JSON.parse(raw);
      }
    } catch {
      // Ignore invalid local storage data.
    }

    const defaultSession = [
      {
        id: 'chat_default',
        title: 'Monthly Cashflow Review',
        updatedAt: new Date().toISOString(),
        messages: [
          {
            id: 'msg_welcome',
            role: 'assistant',
            summary: 'FinSight AI Advisor Ready',
            content:
              'Hello! Ask me about your monthly spending, top expense categories, budget recommendations, or month-over-month comparisons. Responses are generated by your connected FinSight AI backend.',
            timestamp: new Date().toISOString(),
          },
        ],
      },
    ];

    localStorage.setItem(
      CHAT_HISTORY_KEY,
      JSON.stringify(defaultSession)
    );

    return defaultSession;
  },

  saveSessions(sessions) {
    localStorage.setItem(
      CHAT_HISTORY_KEY,
      JSON.stringify(sessions)
    );
  },

  async sendMessage({ prompt, conversationId }) {
    const response = await api.post('/ai/chat', {
      message: prompt,
      ...(conversationId ? { conversationId } : {}),
    });

    const result = unwrap(response);

    return {
      id: `msg_${Date.now()}`,
      role: 'assistant',
      summary: 'FinSight AI Advisor',
      content:
        result.message ||
        result.response ||
        'No response was returned.',
      conversationId: result.conversationId,
      timestamp: new Date().toISOString(),
      source: 'backend-ai',
    };
  },

  generateInsights({
    transactions,
    budgets,
    goals,
    selectedMonth,
    currency,
  }) {
    const fmt = (val) => formatCurrency(val, currency);

    const current = summarizeMonth(
      transactions,
      selectedMonth
    );

    const [yr, mo] = selectedMonth.split('-').map(Number);

    const prevKey = getMonthKey(
      new Date(yr, mo - 2, 1)
    );

    const prev = summarizeMonth(
      transactions,
      prevKey
    );

    const insights = [];

    // 1. Spending behavior analysis
    const topCategory = current.sortedCategories[0];

    if (topCategory) {
      const share =
        current.expenses > 0
          ? Math.round(
              (topCategory.amount / current.expenses) * 100
            )
          : 0;

      insights.push({
        id: 'ins_behavior',
        category: 'Spending Behavior',
        tone: 'neutral',
        title: `${topCategory.category} accounts for ${share}% of monthly expenses`,
        detail: `You spent ${fmt(topCategory.amount)} on ${topCategory.category} out of ${fmt(current.expenses)} total outflows in ${formatMonthKeyLabel(selectedMonth)}.`,
      });
    }

    // 2. Budget optimization / unusual spending alert
    const monthBudgets = budgets.filter(
      (b) => b.month === selectedMonth
    );

    const alerts = monthBudgets
      .map((b) => {
        const spent = transactions
          .filter(
            (t) =>
              t.type === 'expense' &&
              t.category === b.category &&
              getMonthKey(t.date) === selectedMonth
          )
          .reduce(
            (s, t) => s + Number(t.amount),
            0
          );

        const pct =
          b.limit > 0
            ? Math.round((spent / b.limit) * 100)
            : 0;

        return {
          ...b,
          spent,
          pct,
        };
      })
      .sort((a, b) => b.pct - a.pct);

    if (alerts[0] && alerts[0].pct >= 85) {
      insights.push({
        id: 'ins_budget_alert',
        category: 'Unusual Spending Alert',
        tone: alerts[0].pct > 100 ? 'danger' : 'warning',
        title: `${alerts[0].category} is at ${alerts[0].pct}% of budget`,
        detail:
          alerts[0].pct > 100
            ? `Exceeded ${fmt(alerts[0].limit)} limit by ${fmt(alerts[0].spent - alerts[0].limit)}. Consider shifting discretionary items to next month.`
            : `Only ${fmt(alerts[0].limit - alerts[0].spent)} remaining before reaching your ${fmt(alerts[0].limit)} monthly limit.`,
      });
    } else {
      insights.push({
        id: 'ins_budget_ok',
        category: 'Budget Optimization',
        tone: 'success',
        title: 'Category limits are tracking within target',
        detail:
          'None of your active category budgets have crossed the 85% warning threshold for this month.',
      });
    }

    // 3. Savings recommendation
    const nextGoal = goals.find(
      (g) => g.currentAmount < g.targetAmount
    );

    if (current.netSavings > 0 && nextGoal) {
      const remaining =
        nextGoal.targetAmount - nextGoal.currentAmount;

      const monthsEstimate = Math.max(
        1,
        Math.ceil(
          remaining /
            Math.max(1, current.netSavings * 0.5)
        )
      );

      insights.push({
        id: 'ins_savings',
        category: 'Savings Recommendation',
        tone: 'success',
        title: `Allocate ${fmt(Math.round(current.netSavings * 0.5))} toward ${nextGoal.title}`,
        detail: `At half of your current monthly surplus, you can close the remaining ${fmt(remaining)} gap in approximately ${monthsEstimate} month${monthsEstimate > 1 ? 's' : ''}.`,
      });
    } else {
      insights.push({
        id: 'ins_savings_general',
        category: 'Savings Recommendation',
        tone: 'warning',
        title: 'Build a 20% automated savings buffer',
        detail:
          'Setting aside savings immediately on payday helps stabilize monthly net worth even during higher expense weeks.',
      });
    }

    // 4. Monthly financial observation
    const delta = current.expenses - prev.expenses;

    if (prev.expenses > 0) {
      const pctDelta = Math.abs(
        Math.round((delta / prev.expenses) * 100)
      );

      insights.push({
        id: 'ins_observation',
        category: 'Monthly Observation',
        tone: delta <= 0 ? 'success' : 'warning',
        title:
          delta <= 0
            ? `Outflows decreased by ${pctDelta}% vs last month`
            : `Outflows increased by ${pctDelta}% vs last month`,
        detail: `Total spending moved from ${fmt(prev.expenses)} in ${formatMonthKeyLabel(prevKey)} to ${fmt(current.expenses)} in ${formatMonthKeyLabel(selectedMonth)}.`,
      });
    } else {
      insights.push({
        id: 'ins_observation_base',
        category: 'Monthly Observation',
        tone: 'neutral',
        title: `Savings rate stands at ${current.savingsRate.toFixed(1)}%`,
        detail: `Net cash retained this month is ${fmt(current.netSavings)} across ${current.count} ledger entries.`,
      });
    }

    return insights;
  },
};
