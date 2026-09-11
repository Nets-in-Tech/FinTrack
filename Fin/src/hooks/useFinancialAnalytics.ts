import { useMemo, useCallback } from 'react';
import { format, startOfMonth, parseISO, isAfter } from 'date-fns';
import { useTransactions } from './useTransactions';
import { useBudgets } from './useBudgets';
import type { Budget } from '../types';

export interface OverspentBudgetInfo {
  budget: Budget;
  spent: number;
  percent: number;
}

export function useFinancialAnalytics() {
  const { transactions } = useTransactions();
  const { budgets } = useBudgets();

  // 1. Memoized Total Balance (Income minus Expenses & Outflows)
  const totalBalance = useMemo(() => {
    return transactions.reduce((acc, tx) => {
      if (tx.type === 'income') return acc + tx.amount;
      if (tx.type === 'expense' || tx.type === 'transfer') return acc - tx.amount;
      return acc;
    }, 0);
  }, [transactions]);

  // Current month reference point
  const currentMonthKey = useMemo(() => format(new Date(), 'yyyy-MM'), []);
  const startOfCurrentMonth = useMemo(() => startOfMonth(new Date()), []);

  // 2. Memoized Current Month Income
  const currentMonthIncome = useMemo(() => {
    return transactions
      .filter((tx) => {
        if (tx.type !== 'income') return false;
        try {
          const txDate = parseISO(tx.date);
          return (
            isAfter(txDate, startOfCurrentMonth) ||
            format(txDate, 'yyyy-MM') === currentMonthKey
          );
        } catch {
          return false;
        }
      })
      .reduce((sum, tx) => sum + tx.amount, 0);
  }, [transactions, startOfCurrentMonth, currentMonthKey]);

  // 3. Memoized Current Month Expenses & Outflows
  const currentMonthExpenses = useMemo(() => {
    return transactions
      .filter((tx) => {
        if (tx.type !== 'expense' && tx.type !== 'transfer') return false;
        try {
          const txDate = parseISO(tx.date);
          return (
            isAfter(txDate, startOfCurrentMonth) ||
            format(txDate, 'yyyy-MM') === currentMonthKey
          );
        } catch {
          return false;
        }
      })
      .reduce((sum, tx) => sum + tx.amount, 0);
  }, [transactions, startOfCurrentMonth, currentMonthKey]);

  // 4. Memoized Category Spending Lookup Map for current month expenses
  const categorySpendingMap = useMemo(() => {
    const map: Record<string, number> = {};

    transactions.forEach((tx) => {
      if (tx.type !== 'expense') return;
      try {
        const txDate = parseISO(tx.date);
        const inCurrentMonth =
          isAfter(txDate, startOfCurrentMonth) ||
          format(txDate, 'yyyy-MM') === currentMonthKey;

        if (inCurrentMonth) {
          const normalizedCat = tx.category.toLowerCase();
          map[normalizedCat] = (map[normalizedCat] || 0) + tx.amount;
        }
      } catch {
        // Skip invalid date
      }
    });

    return map;
  }, [transactions, startOfCurrentMonth, currentMonthKey]);

  // Memoized getter for category spending
  const getCategorySpending = useCallback(
    (category: string): number => {
      if (!category) return 0;
      return categorySpendingMap[category.toLowerCase()] || 0;
    },
    [categorySpendingMap]
  );

  // 5. Memoized Overspent Budgets Alert Calculation
  const overspentBudgets = useMemo<OverspentBudgetInfo[]>(() => {
    const results: OverspentBudgetInfo[] = [];

    budgets.forEach((budget) => {
      const spent = categorySpendingMap[budget.category.toLowerCase()] || 0;
      const percent =
        budget.limit_amount > 0 ? (spent / budget.limit_amount) * 100 : 0;
      if (percent >= (budget.alert_threshold || 80)) {
        results.push({
          budget,
          spent,
          percent,
        });
      }
    });

    return results;
  }, [budgets, categorySpendingMap]);

  const getOverspentBudgets = useCallback(() => overspentBudgets, [overspentBudgets]);
  const getTotalBalance = useCallback(() => totalBalance, [totalBalance]);
  const getCurrentMonthIncome = useCallback(() => currentMonthIncome, [currentMonthIncome]);
  const getCurrentMonthExpenses = useCallback(() => currentMonthExpenses, [currentMonthExpenses]);

  return {
    totalBalance,
    currentMonthIncome,
    currentMonthExpenses,
    categorySpendingMap,
    overspentBudgets,
    getCategorySpending,
    getOverspentBudgets,
    getTotalBalance,
    getCurrentMonthIncome,
    getCurrentMonthExpenses,
  };
}
