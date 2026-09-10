import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { format, startOfMonth, parseISO, isAfter } from 'date-fns';
import type { 
  Transaction, 
  Budget, 
  SavingsGoal, 
  SavingsTransfer, 
  NotificationPreferences, 
  ToastMessage,
  PaymentMethod 
} from '../types';
import { getSupabaseClient, uploadReceiptImage } from '../lib/supabase';
import { useAuth } from './AuthContext';

interface FinanceState {
  // Database Entities
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  savingsTransfers: SavingsTransfer[];
  notificationPreferences: NotificationPreferences;
  toasts: ToastMessage[];

  // App Status
  isLoading: boolean;
  isQuickAddOpen: boolean;

  // Global UI Filters
  searchQuery: string;
  selectedCategoryFilter: string;
  selectedTypeFilter: string;
  selectedPaymentFilter: string;
}

type FinanceAction =
  | { type: 'SET_DATA'; payload: {
      transactions: Transaction[];
      budgets: Budget[];
      savingsGoals: SavingsGoal[];
      savingsTransfers: SavingsTransfer[];
      notificationPreferences: NotificationPreferences;
    } }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_QUICK_ADD_OPEN'; payload: boolean }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'SET_CATEGORY_FILTER'; payload: string }
  | { type: 'SET_TYPE_FILTER'; payload: string }
  | { type: 'SET_PAYMENT_FILTER'; payload: string }
  | { type: 'ADD_TOAST'; payload: ToastMessage }
  | { type: 'REMOVE_TOAST'; payload: string }
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'UPDATE_TRANSACTION'; payload: { id: string; updates: Partial<Transaction> } }
  | { type: 'DELETE_TRANSACTION'; payload: string }
  | { type: 'SET_TRANSACTIONS'; payload: Transaction[] }
  | { type: 'ADD_BUDGET'; payload: Budget }
  | { type: 'UPDATE_BUDGET'; payload: { id: string; updates: Partial<Budget> } }
  | { type: 'DELETE_BUDGET'; payload: string }
  | { type: 'ADD_SAVINGS_GOAL'; payload: SavingsGoal }
  | { type: 'UPDATE_SAVINGS_GOAL'; payload: { id: string; updates: Partial<SavingsGoal> } }
  | { type: 'DELETE_SAVINGS_GOAL'; payload: string }
  | { type: 'ADD_SAVINGS_TRANSFER'; payload: SavingsTransfer }
  | { type: 'UPDATE_NOTIFICATION_PREFS'; payload: Partial<NotificationPreferences> };

const DEFAULT_NOTIFICATION_PREFS: NotificationPreferences = {
  daily_reminder: true,
  overspend_alert: true,
  bill_reminder: true,
  weekly_digest: false,
};

const initialState: FinanceState = {
  transactions: [],
  budgets: [],
  savingsGoals: [],
  savingsTransfers: [],
  notificationPreferences: DEFAULT_NOTIFICATION_PREFS,
  toasts: [],
  isLoading: false,
  isQuickAddOpen: false,
  searchQuery: '',
  selectedCategoryFilter: 'ALL',
  selectedTypeFilter: 'ALL',
  selectedPaymentFilter: 'ALL',
};

function financeReducer(state: FinanceState, action: FinanceAction): FinanceState {
  switch (action.type) {
    case 'SET_DATA':
      return {
        ...state,
        transactions: action.payload.transactions,
        budgets: action.payload.budgets,
        savingsGoals: action.payload.savingsGoals,
        savingsTransfers: action.payload.savingsTransfers,
        notificationPreferences: action.payload.notificationPreferences,
        isLoading: false,
      };

    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    case 'SET_QUICK_ADD_OPEN':
      return { ...state, isQuickAddOpen: action.payload };

    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };

    case 'SET_CATEGORY_FILTER':
      return { ...state, selectedCategoryFilter: action.payload };

    case 'SET_TYPE_FILTER':
      return { ...state, selectedTypeFilter: action.payload };

    case 'SET_PAYMENT_FILTER':
      return { ...state, selectedPaymentFilter: action.payload };

    case 'ADD_TOAST':
      return { ...state, toasts: [...state.toasts, action.payload] };

    case 'REMOVE_TOAST':
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.payload) };

    case 'ADD_TRANSACTION':
      return { ...state, transactions: [action.payload, ...state.transactions] };

    case 'UPDATE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t.id === action.payload.id ? { ...t, ...action.payload.updates } : t
        ),
      };

    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter((t) => t.id !== action.payload),
      };

    case 'SET_TRANSACTIONS':
      return { ...state, transactions: action.payload };

    case 'ADD_BUDGET':
      return {
        ...state,
        budgets: [...state.budgets.filter((b) => b.category !== action.payload.category), action.payload],
      };

    case 'UPDATE_BUDGET':
      return {
        ...state,
        budgets: state.budgets.map((b) =>
          b.id === action.payload.id ? { ...b, ...action.payload.updates } : b
        ),
      };

    case 'DELETE_BUDGET':
      return {
        ...state,
        budgets: state.budgets.filter((b) => b.id !== action.payload),
      };

    case 'ADD_SAVINGS_GOAL':
      return {
        ...state,
        savingsGoals: [...state.savingsGoals, action.payload],
      };

    case 'UPDATE_SAVINGS_GOAL':
      return {
        ...state,
        savingsGoals: state.savingsGoals.map((g) => {
          if (g.id === action.payload.id) {
            const updated = { ...g, ...action.payload.updates };
            if (updated.current_amount >= updated.target_amount) {
              updated.is_completed = true;
            }
            return updated;
          }
          return g;
        }),
      };

    case 'DELETE_SAVINGS_GOAL':
      return {
        ...state,
        savingsGoals: state.savingsGoals.filter((g) => g.id !== action.payload),
      };

    case 'ADD_SAVINGS_TRANSFER':
      return {
        ...state,
        savingsTransfers: [action.payload, ...state.savingsTransfers],
      };

    case 'UPDATE_NOTIFICATION_PREFS':
      return {
        ...state,
        notificationPreferences: { ...state.notificationPreferences, ...action.payload },
      };

    default:
      return state;
  }
}

interface FinanceContextType {
  // State
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  savingsTransfers: SavingsTransfer[];
  notificationPreferences: NotificationPreferences;
  toasts: ToastMessage[];
  isLoading: boolean;
  isQuickAddOpen: boolean;
  searchQuery: string;
  selectedCategoryFilter: string;
  selectedTypeFilter: string;
  selectedPaymentFilter: string;
  profile: any; // Convenience alias for backward compatibility

  // Global UI Setters
  setQuickAddOpen: (open: boolean) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategoryFilter: (cat: string) => void;
  setSelectedTypeFilter: (type: string) => void;
  setSelectedPaymentFilter: (payment: string) => void;

  // Toast Notifications
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;

  // Supabase Data Operations
  fetchFinancialData: () => Promise<void>;
  addTransaction: (tx: Omit<Transaction, 'id' | 'created_at'>, receiptFile?: File) => Promise<Transaction | null>;
  editTransaction: (id: string, updates: Partial<Transaction>, receiptFile?: File) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  importTransactions: (txs: Omit<Transaction, 'id' | 'created_at'>[]) => Promise<number>;

  addBudget: (b: Omit<Budget, 'id' | 'created_at'>) => Promise<void>;
  updateBudget: (id: string, updates: Partial<Budget>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;

  addSavingsGoal: (g: Omit<SavingsGoal, 'id' | 'created_at' | 'current_amount' | 'is_completed'>) => Promise<void>;
  updateSavingsGoal: (id: string, updates: Partial<SavingsGoal>) => Promise<void>;
  deleteSavingsGoal: (id: string) => Promise<void>;
  transferToSavings: (goalId: string, amount: number, sourcePayment: PaymentMethod, note?: string) => Promise<void>;

  updateProfile: (updates: Partial<any>) => Promise<void>;
  updateNotificationPreferences: (prefs: Partial<NotificationPreferences>) => Promise<void>;

  // Financial Analytics & Calculations
  getTotalBalance: () => number;
  getCurrentMonthIncome: () => number;
  getCurrentMonthExpenses: () => number;
  getCategorySpending: (category: string) => number;
  getOverspentBudgets: () => { budget: Budget; spent: number; percent: number }[];
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(financeReducer, initialState);
  const { user, profile, updateProfile: authUpdateProfile } = useAuth();

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = 'toast-' + Math.random().toString(36).substring(2, 9);
    dispatch({ type: 'ADD_TOAST', payload: { ...toast, id } });
    setTimeout(() => {
      dispatch({ type: 'REMOVE_TOAST', payload: id });
    }, 4500);
  }, []);

  const removeToast = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_TOAST', payload: id });
  }, []);

  const fetchFinancialData = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) return;

    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      // 1. Fetch Transactions
      const { data: txData, error: txErr } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false });

      if (txErr) console.error('Error fetching transactions:', txErr);

      // 2. Fetch Budgets
      const { data: bData, error: bErr } = await supabase
        .from('budgets')
        .select('*')
        .eq('user_id', user.id);

      if (bErr) console.error('Error fetching budgets:', bErr);

      // 3. Fetch Savings Goals
      const { data: sgData, error: sgErr } = await supabase
        .from('savings_goals')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (sgErr) console.error('Error fetching savings goals:', sgErr);

      // 4. Fetch Savings Transfers
      const { data: stData, error: stErr } = await supabase
        .from('savings_transfers')
        .select('*')
        .eq('user_id', user.id)
        .order('transfer_date', { ascending: false });

      if (stErr) console.error('Error fetching savings transfers:', stErr);

      // 5. Fetch Notification Preferences
      const { data: npData, error: npErr } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (npErr && npErr.code !== 'PGRST116') {
        console.error('Error fetching notification preferences:', npErr);
      }

      const formattedTxs: Transaction[] = (txData || []).map((t) => ({
        id: t.id,
        user_id: t.user_id,
        amount: Number(t.amount),
        type: t.type,
        category: t.category,
        payment_method: t.payment_method,
        description: t.description,
        notes: t.notes,
        date: t.date,
        receipt_url: t.receipt_url,
        created_at: t.created_at,
      }));

      const formattedBudgets: Budget[] = (bData || []).map((b) => ({
        id: b.id,
        user_id: b.user_id,
        category: b.category,
        limit_amount: Number(b.limit_amount),
        period: b.period,
        alert_threshold: b.alert_threshold,
        created_at: b.created_at,
      }));

      const formattedSavings: SavingsGoal[] = (sgData || []).map((g) => ({
        id: g.id,
        user_id: g.user_id,
        title: g.title,
        target_amount: Number(g.target_amount),
        current_amount: Number(g.current_amount),
        target_date: g.target_date,
        category: g.category,
        icon: g.icon,
        color: g.color,
        is_completed: g.is_completed,
        created_at: g.created_at,
      }));

      const formattedTransfers: SavingsTransfer[] = (stData || []).map((st) => ({
        id: st.id,
        user_id: st.user_id,
        goal_id: st.goal_id,
        amount: Number(st.amount),
        source_payment_method: st.source_payment_method,
        note: st.note,
        transfer_date: st.transfer_date,
        created_at: st.created_at,
      }));

      dispatch({
        type: 'SET_DATA',
        payload: {
          transactions: formattedTxs,
          budgets: formattedBudgets,
          savingsGoals: formattedSavings,
          savingsTransfers: formattedTransfers,
          notificationPreferences: npData
            ? {
                daily_reminder: npData.daily_reminder ?? true,
                overspend_alert: npData.overspend_alert ?? true,
                bill_reminder: npData.bill_reminder ?? true,
                weekly_digest: npData.weekly_digest ?? false,
              }
            : DEFAULT_NOTIFICATION_PREFS,
        },
      });
    } catch (err) {
      console.error('Failed to load financial records from Supabase:', err);
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [user]);

  // Load data when user changes
  useEffect(() => {
    if (user) {
      fetchFinancialData();
    } else {
      dispatch({
        type: 'SET_DATA',
        payload: {
          transactions: [],
          budgets: [],
          savingsGoals: [],
          savingsTransfers: [],
          notificationPreferences: DEFAULT_NOTIFICATION_PREFS,
        },
      });
    }
  }, [user, fetchFinancialData]);

  // Transaction Operations
  const addTransaction = async (txData: Omit<Transaction, 'id' | 'created_at'>, receiptFile?: File): Promise<Transaction | null> => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) {
      addToast({
        type: 'error',
        title: 'Authentication Required',
        message: 'Please sign in to save transactions.',
      });
      return null;
    }

    try {
      let receiptUrl = txData.receipt_url;
      if (receiptFile) {
        const uploadedUrl = await uploadReceiptImage(receiptFile, user.id);
        if (uploadedUrl) receiptUrl = uploadedUrl;
      }

      const { data, error } = await supabase
        .from('transactions')
        .insert({
          user_id: user.id,
          amount: txData.amount,
          type: txData.type,
          category: txData.category,
          payment_method: txData.payment_method,
          description: txData.description,
          notes: txData.notes,
          date: txData.date,
          receipt_url: receiptUrl,
        })
        .select()
        .single();

      if (error) throw error;

      const newTx: Transaction = {
        id: data.id,
        user_id: data.user_id,
        amount: Number(data.amount),
        type: data.type,
        category: data.category,
        payment_method: data.payment_method,
        description: data.description,
        notes: data.notes,
        date: data.date,
        receipt_url: data.receipt_url,
        created_at: data.created_at,
      };

      dispatch({ type: 'ADD_TRANSACTION', payload: newTx });

      addToast({
        type: 'success',
        title: 'Transaction Saved',
        message: `${newTx.description} (${newTx.amount.toLocaleString()} ETB) recorded to Supabase.`,
      });

      return newTx;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not save transaction.';
      console.error('Supabase addTransaction error:', err);
      addToast({
        type: 'error',
        title: 'Save Failed',
        message: msg,
      });
      return null;
    }
  };

  const editTransaction = async (id: string, updates: Partial<Transaction>, receiptFile?: File) => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) return;

    try {
      let finalUpdates = { ...updates };
      if (receiptFile) {
        const uploadedUrl = await uploadReceiptImage(receiptFile, user.id);
        if (uploadedUrl) finalUpdates.receipt_url = uploadedUrl;
      }

      const { error } = await supabase
        .from('transactions')
        .update({
          ...finalUpdates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;

      dispatch({ type: 'UPDATE_TRANSACTION', payload: { id, updates: finalUpdates } });

      addToast({
        type: 'info',
        title: 'Transaction Updated',
        message: 'Changes saved to Supabase ledger.',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not update transaction.';
      console.error('Supabase editTransaction error:', err);
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: msg,
      });
    }
  };

  const deleteTransaction = async (id: string) => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) return;

    try {
      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;

      dispatch({ type: 'DELETE_TRANSACTION', payload: id });

      addToast({
        type: 'warning',
        title: 'Transaction Deleted',
        message: 'Record removed permanently from Supabase.',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not delete transaction.';
      console.error('Supabase deleteTransaction error:', err);
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: msg,
      });
    }
  };

  const importTransactions = async (txs: Omit<Transaction, 'id' | 'created_at'>[]): Promise<number> => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) return 0;

    try {
      const rowsToInsert = txs.map((t) => ({
        user_id: user.id,
        amount: t.amount,
        type: t.type,
        category: t.category,
        payment_method: t.payment_method,
        description: t.description,
        notes: t.notes,
        date: t.date,
        receipt_url: t.receipt_url,
      }));

      const { data, error } = await supabase
        .from('transactions')
        .insert(rowsToInsert)
        .select();

      if (error) throw error;

      await fetchFinancialData();

      const count = data?.length || txs.length;
      addToast({
        type: 'success',
        title: 'CSV Import Complete',
        message: `Successfully imported ${count} transactions to Supabase.`,
      });

      return count;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not import transactions.';
      console.error('Supabase importTransactions error:', err);
      addToast({
        type: 'error',
        title: 'Import Failed',
        message: msg,
      });
      return 0;
    }
  };

  // Budget Operations
  const addBudget = async (budgetData: Omit<Budget, 'id' | 'created_at'>) => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) return;

    try {
      const { data, error } = await supabase
        .from('budgets')
        .upsert({
          user_id: user.id,
          category: budgetData.category,
          limit_amount: budgetData.limit_amount,
          period: budgetData.period || 'monthly',
          alert_threshold: budgetData.alert_threshold || 80,
        }, {
          onConflict: 'user_id,category,period',
        })
        .select()
        .single();

      if (error) throw error;

      const newBudget: Budget = {
        id: data.id,
        user_id: data.user_id,
        category: data.category,
        limit_amount: Number(data.limit_amount),
        period: data.period,
        alert_threshold: data.alert_threshold,
        created_at: data.created_at,
      };

      dispatch({ type: 'ADD_BUDGET', payload: newBudget });

      addToast({
        type: 'success',
        title: 'Budget Created',
        message: `Limit for ${newBudget.category} set to ${newBudget.limit_amount.toLocaleString()} ETB.`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create budget.';
      console.error('Supabase addBudget error:', err);
      addToast({
        type: 'error',
        title: 'Budget Creation Error',
        message: msg,
      });
    }
  };

  const updateBudget = async (id: string, updates: Partial<Budget>) => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) return;

    try {
      const { error } = await supabase
        .from('budgets')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;

      dispatch({ type: 'UPDATE_BUDGET', payload: { id, updates } });

      addToast({
        type: 'info',
        title: 'Budget Updated',
        message: 'Spending limit modified in Supabase.',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update budget.';
      console.error('Supabase updateBudget error:', err);
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: msg,
      });
    }
  };

  const deleteBudget = async (id: string) => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) return;

    try {
      const { error } = await supabase
        .from('budgets')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;

      dispatch({ type: 'DELETE_BUDGET', payload: id });

      addToast({
        type: 'warning',
        title: 'Budget Removed',
        message: 'Category limit deleted from Supabase.',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete budget.';
      console.error('Supabase deleteBudget error:', err);
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: msg,
      });
    }
  };

  // Savings Goal Operations
  const addSavingsGoal = async (goalData: Omit<SavingsGoal, 'id' | 'created_at' | 'current_amount' | 'is_completed'>) => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) return;

    try {
      const { data, error } = await supabase
        .from('savings_goals')
        .insert({
          user_id: user.id,
          title: goalData.title,
          target_amount: goalData.target_amount,
          current_amount: 0,
          target_date: goalData.target_date || null,
          category: goalData.category || 'general',
          icon: goalData.icon || 'Target',
          color: goalData.color || '#10b981',
          is_completed: false,
        })
        .select()
        .single();

      if (error) throw error;

      const newGoal: SavingsGoal = {
        id: data.id,
        user_id: data.user_id,
        title: data.title,
        target_amount: Number(data.target_amount),
        current_amount: Number(data.current_amount),
        target_date: data.target_date,
        category: data.category,
        icon: data.icon,
        color: data.color,
        is_completed: data.is_completed,
        created_at: data.created_at,
      };

      dispatch({ type: 'ADD_SAVINGS_GOAL', payload: newGoal });

      addToast({
        type: 'success',
        title: 'Savings Goal Created',
        message: `Target "${newGoal.title}" (${newGoal.target_amount.toLocaleString()} ETB) saved to Supabase.`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create savings goal.';
      console.error('Supabase addSavingsGoal error:', err);
      addToast({
        type: 'error',
        title: 'Goal Error',
        message: msg,
      });
    }
  };

  const updateSavingsGoal = async (id: string, updates: Partial<SavingsGoal>) => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) return;

    try {
      const { error } = await supabase
        .from('savings_goals')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;

      dispatch({ type: 'UPDATE_SAVINGS_GOAL', payload: { id, updates } });
    } catch (err: unknown) {
      console.error('Supabase updateSavingsGoal error:', err);
    }
  };

  const deleteSavingsGoal = async (id: string) => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) return;

    try {
      const { error } = await supabase
        .from('savings_goals')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;

      dispatch({ type: 'DELETE_SAVINGS_GOAL', payload: id });

      addToast({
        type: 'warning',
        title: 'Goal Deleted',
        message: 'Savings goal removed from Supabase.',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete goal.';
      console.error('Supabase deleteSavingsGoal error:', err);
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: msg,
      });
    }
  };

  const transferToSavings = async (goalId: string, amount: number, sourcePayment: PaymentMethod, note?: string) => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) return;

    const goal = state.savingsGoals.find((g) => g.id === goalId);
    if (!goal) return;

    const newCurrent = goal.current_amount + amount;
    const isCompleted = newCurrent >= goal.target_amount;
    const todayStr = format(new Date(), 'yyyy-MM-dd');

    try {
      // 1. Insert Savings Transfer Log
      const { data: stData, error: stErr } = await supabase
        .from('savings_transfers')
        .insert({
          user_id: user.id,
          goal_id: goalId,
          amount,
          source_payment_method: sourcePayment,
          note: note || `Transfer to ${goal.title}`,
          transfer_date: todayStr,
        })
        .select()
        .single();

      if (stErr) throw stErr;

      // 2. Update Goal Current Amount
      const { error: sgErr } = await supabase
        .from('savings_goals')
        .update({
          current_amount: newCurrent,
          is_completed: isCompleted,
          updated_at: new Date().toISOString(),
        })
        .eq('id', goalId)
        .eq('user_id', user.id);

      if (sgErr) throw sgErr;

      // 3. Log a ledger transaction for this transfer
      const { data: txData, error: txErr } = await supabase
        .from('transactions')
        .insert({
          user_id: user.id,
          amount,
          type: 'transfer',
          category: 'Savings & Investment',
          payment_method: sourcePayment,
          description: `Savings Transfer: ${goal.title}`,
          notes: note || 'Moved funds into savings bucket',
          date: todayStr,
        })
        .select()
        .single();

      if (txErr) console.error('Failed to log transfer transaction:', txErr);

      // 4. Update Reducer State
      if (stData) {
        dispatch({
          type: 'ADD_SAVINGS_TRANSFER',
          payload: {
            id: stData.id,
            user_id: stData.user_id,
            goal_id: stData.goal_id,
            amount: Number(stData.amount),
            source_payment_method: stData.source_payment_method,
            note: stData.note,
            transfer_date: stData.transfer_date,
            created_at: stData.created_at,
          },
        });
      }

      dispatch({
        type: 'UPDATE_SAVINGS_GOAL',
        payload: {
          id: goalId,
          updates: { current_amount: newCurrent, is_completed: isCompleted },
        },
      });

      if (txData) {
        dispatch({
          type: 'ADD_TRANSACTION',
          payload: {
            id: txData.id,
            user_id: txData.user_id,
            amount: Number(txData.amount),
            type: txData.type,
            category: txData.category,
            payment_method: txData.payment_method,
            description: txData.description,
            notes: txData.notes,
            date: txData.date,
            created_at: txData.created_at,
          },
        });
      }

      addToast({
        type: 'success',
        title: 'Funds Transferred!',
        message: `Added ${amount.toLocaleString()} ETB to "${goal.title}".`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Transfer to savings failed.';
      console.error('Supabase transferToSavings error:', err);
      addToast({
        type: 'error',
        title: 'Transfer Failed',
        message: msg,
      });
    }
  };

  const updateProfile = async (updates: Partial<any>) => {
    const { error } = await authUpdateProfile(updates);
    if (!error) {
      addToast({
        type: 'success',
        title: 'Profile Updated',
        message: 'Your settings have been saved to Supabase.',
      });
    }
  };

  const updateNotificationPreferences = async (prefs: Partial<NotificationPreferences>) => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) return;

    try {
      const updated = { ...state.notificationPreferences, ...prefs };

      const { error } = await supabase
        .from('notification_preferences')
        .upsert({
          user_id: user.id,
          ...updated,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id',
        });

      if (error) throw error;

      dispatch({ type: 'UPDATE_NOTIFICATION_PREFS', payload: prefs });

      addToast({
        type: 'info',
        title: 'Notification Settings',
        message: 'Alert preferences updated in Supabase.',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update alert settings.';
      console.error('Supabase updateNotificationPreferences error:', err);
      addToast({
        type: 'error',
        title: 'Settings Error',
        message: msg,
      });
    }
  };

  // Calculations
  const getTotalBalance = (): number => {
    return state.transactions.reduce((acc, tx) => {
      if (tx.type === 'income') return acc + tx.amount;
      if (tx.type === 'expense' || tx.type === 'transfer') return acc - tx.amount;
      return acc;
    }, 0);
  };

  const getCurrentMonthIncome = (): number => {
    const startMonth = startOfMonth(new Date());

    return state.transactions
      .filter((tx) => {
        if (tx.type !== 'income') return false;
        try {
          const txDate = parseISO(tx.date);
          return isAfter(txDate, startMonth) || format(txDate, 'yyyy-MM') === format(startMonth, 'yyyy-MM');
        } catch {
          return false;
        }
      })
      .reduce((sum, tx) => sum + tx.amount, 0);
  };

  const getCurrentMonthExpenses = (): number => {
    const startMonth = startOfMonth(new Date());

    return state.transactions
      .filter((tx) => {
        if (tx.type !== 'expense' && tx.type !== 'transfer') return false;
        try {
          const txDate = parseISO(tx.date);
          return isAfter(txDate, startMonth) || format(txDate, 'yyyy-MM') === format(startMonth, 'yyyy-MM');
        } catch {
          return false;
        }
      })
      .reduce((sum, tx) => sum + tx.amount, 0);
  };

  const getCategorySpending = (category: string): number => {
    const startMonth = startOfMonth(new Date());

    return state.transactions
      .filter((tx) => {
        if (tx.type !== 'expense') return false;
        if (tx.category.toLowerCase() !== category.toLowerCase()) return false;
        try {
          const txDate = parseISO(tx.date);
          return isAfter(txDate, startMonth) || format(txDate, 'yyyy-MM') === format(startMonth, 'yyyy-MM');
        } catch {
          return false;
        }
      })
      .reduce((sum, tx) => sum + tx.amount, 0);
  };

  const getOverspentBudgets = (): { budget: Budget; spent: number; percent: number }[] => {
    const results: { budget: Budget; spent: number; percent: number }[] = [];

    state.budgets.forEach((budget) => {
      const spent = getCategorySpending(budget.category);
      const percent = budget.limit_amount > 0 ? (spent / budget.limit_amount) * 100 : 0;
      if (percent >= (budget.alert_threshold || 80)) {
        results.push({
          budget,
          spent,
          percent,
        });
      }
    });

    return results;
  };

  const value: FinanceContextType = {
    transactions: state.transactions,
    budgets: state.budgets,
    savingsGoals: state.savingsGoals,
    savingsTransfers: state.savingsTransfers,
    notificationPreferences: state.notificationPreferences,
    toasts: state.toasts,
    isLoading: state.isLoading,
    isQuickAddOpen: state.isQuickAddOpen,
    searchQuery: state.searchQuery,
    selectedCategoryFilter: state.selectedCategoryFilter,
    selectedTypeFilter: state.selectedTypeFilter,
    selectedPaymentFilter: state.selectedPaymentFilter,
    profile: profile || {
      full_name: 'FinTrack User',
      email: user?.email || '',
      currency: 'ETB',
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },

    setQuickAddOpen: (open) => dispatch({ type: 'SET_QUICK_ADD_OPEN', payload: open }),
    setSearchQuery: (query) => dispatch({ type: 'SET_SEARCH_QUERY', payload: query }),
    setSelectedCategoryFilter: (cat) => dispatch({ type: 'SET_CATEGORY_FILTER', payload: cat }),
    setSelectedTypeFilter: (type) => dispatch({ type: 'SET_TYPE_FILTER', payload: type }),
    setSelectedPaymentFilter: (pm) => dispatch({ type: 'SET_PAYMENT_FILTER', payload: pm }),

    addToast,
    removeToast,

    fetchFinancialData,
    addTransaction,
    editTransaction,
    deleteTransaction,
    importTransactions,

    addBudget,
    updateBudget,
    deleteBudget,

    addSavingsGoal,
    updateSavingsGoal,
    deleteSavingsGoal,
    transferToSavings,

    updateProfile,
    updateNotificationPreferences,

    getTotalBalance,
    getCurrentMonthIncome,
    getCurrentMonthExpenses,
    getCategorySpending,
    getOverspentBudgets,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
};

export function useFinance(): FinanceContextType {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
}
