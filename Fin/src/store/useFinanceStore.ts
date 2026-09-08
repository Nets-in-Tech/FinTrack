import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { format, subDays, startOfMonth, parseISO, isAfter } from 'date-fns';
import type { 
  Transaction, 
  Budget, 
  SavingsGoal, 
  SavingsTransfer, 
  UserProfile, 
  NotificationPreferences, 
  ToastMessage,
  PaymentMethod 
} from '../types';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';

interface FinanceState {
  // Data
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  savingsTransfers: SavingsTransfer[];
  profile: UserProfile;
  notificationPreferences: NotificationPreferences;
  toasts: ToastMessage[];

  // App & Sync Status
  isLoading: boolean;
  isSupabaseSynced: boolean;
  isQuickAddOpen: boolean;

  // UI Filters
  searchQuery: string;
  selectedCategoryFilter: string;
  selectedTypeFilter: string;
  selectedPaymentFilter: string;

  // Actions
  setQuickAddOpen: (open: boolean) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategoryFilter: (cat: string) => void;
  setSelectedTypeFilter: (type: string) => void;
  setSelectedPaymentFilter: (payment: string) => void;
  
  // Toast notifications
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;

  // Transaction Operations
  addTransaction: (tx: Omit<Transaction, 'id' | 'created_at'>) => Promise<Transaction>;
  editTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  importTransactions: (txs: Omit<Transaction, 'id' | 'created_at'>[]) => Promise<number>;

  // Budget Operations
  addBudget: (b: Omit<Budget, 'id' | 'created_at'>) => Promise<void>;
  updateBudget: (id: string, updates: Partial<Budget>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;

  // Savings Goal Operations
  addSavingsGoal: (g: Omit<SavingsGoal, 'id' | 'created_at' | 'current_amount' | 'is_completed'>) => Promise<void>;
  updateSavingsGoal: (id: string, updates: Partial<SavingsGoal>) => Promise<void>;
  deleteSavingsGoal: (id: string) => Promise<void>;
  transferToSavings: (goalId: string, amount: number, sourcePayment: PaymentMethod, note?: string) => Promise<void>;

  // Profile & Settings Operations
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  updateNotificationPreferences: (prefs: Partial<NotificationPreferences>) => Promise<void>;

  // Supabase Cloud Sync
  syncWithSupabase: () => Promise<void>;
  resetToDemoData: () => void;

  // Calculation Helpers
  getTotalBalance: () => number;
  getCurrentMonthIncome: () => number;
  getCurrentMonthExpenses: () => number;
  getCategorySpending: (category: string) => number;
  getOverspentBudgets: () => { budget: Budget; spent: number; percent: number }[];
}

const todayStr = format(new Date(), 'yyyy-MM-dd');
const yesterdayStr = format(subDays(new Date(), 1), 'yyyy-MM-dd');
const twoDaysAgoStr = format(subDays(new Date(), 2), 'yyyy-MM-dd');
const fiveDaysAgoStr = format(subDays(new Date(), 5), 'yyyy-MM-dd');
const tenDaysAgoStr = format(subDays(new Date(), 10), 'yyyy-MM-dd');

export const INITIAL_DEMO_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    type: 'income',
    amount: 52000,
    category: 'Salary & Employment',
    payment_method: 'CBE',
    description: 'Monthly Senior Dev Salary',
    notes: 'Direct CBE corporate payroll deposit',
    date: todayStr,
  },
  {
    id: 'tx-2',
    type: 'expense',
    amount: 15000,
    category: 'Housing & Rent',
    payment_method: 'telebirr',
    description: 'Apartment Monthly Rent (Bole)',
    notes: 'Paid via telebirr SuperApp to landlord',
    date: yesterdayStr,
  },
  {
    id: 'tx-3',
    type: 'expense',
    amount: 3450,
    category: 'Food & Dining',
    payment_method: 'Cash',
    description: 'Family Grocery Shopping at Safeway',
    notes: 'Vegetables, teff flour, olive oil, and spices',
    date: yesterdayStr,
  },
  {
    id: 'tx-4',
    type: 'income',
    amount: 18500,
    category: 'Freelance & Projects',
    payment_method: 'Chapa',
    description: 'FinTech Dashboard Consulting',
    notes: 'Payment received via Chapa Checkout',
    date: twoDaysAgoStr,
  },
  {
    id: 'tx-5',
    type: 'expense',
    amount: 1450,
    category: 'Transportation',
    payment_method: 'telebirr',
    description: 'Ride Taxi & Bajaj Commutes',
    notes: 'Weekly transport expense',
    date: fiveDaysAgoStr,
  },
  {
    id: 'tx-6',
    type: 'expense',
    amount: 1250,
    category: 'Utilities & Internet',
    payment_method: 'telebirr',
    description: 'Ethio Telecom Fiber 50Mbps Bill',
    notes: 'Home internet monthly subscription',
    date: tenDaysAgoStr,
  },
  {
    id: 'tx-7',
    type: 'expense',
    amount: 2850,
    category: 'Entertainment & Leisure',
    payment_method: 'telebirr',
    description: 'Weekend Dining & Cinema in Edna Mall',
    notes: 'Dinner with friends + movie tickets',
    date: tenDaysAgoStr,
  },
];

export const INITIAL_DEMO_BUDGETS: Budget[] = [
  {
    id: 'b-1',
    category: 'Food & Dining',
    limit_amount: 6000,
    period: 'monthly',
    alert_threshold: 80,
  },
  {
    id: 'b-2',
    category: 'Housing & Rent',
    limit_amount: 15000,
    period: 'monthly',
    alert_threshold: 80,
  },
  {
    id: 'b-3',
    category: 'Transportation',
    limit_amount: 3000,
    period: 'monthly',
    alert_threshold: 80,
  },
  {
    id: 'b-4',
    category: 'Utilities & Internet',
    limit_amount: 2000,
    period: 'monthly',
    alert_threshold: 80,
  },
  {
    id: 'b-5',
    category: 'Entertainment & Leisure',
    limit_amount: 2500, // Spent 2850 -> Blown!
    period: 'monthly',
    alert_threshold: 80,
  },
];

export const INITIAL_DEMO_SAVINGS: SavingsGoal[] = [
  {
    id: 'sg-1',
    title: 'Buy MacBook Pro M3',
    target_amount: 95000,
    current_amount: 65000,
    target_date: '2026-12-31',
    category: 'Electronics',
    icon: 'Laptop',
    color: '#3b82f6',
    is_completed: false,
  },
  {
    id: 'sg-2',
    title: 'Emergency Safety Reserve',
    target_amount: 150000,
    current_amount: 112500,
    target_date: '2027-06-30',
    category: 'Emergency',
    icon: 'Shield',
    color: '#10b981',
    is_completed: false,
  },
  {
    id: 'sg-3',
    title: 'Trip to Hawassa Resort',
    target_amount: 25000,
    current_amount: 25000,
    target_date: '2026-10-15',
    category: 'Vacation',
    icon: 'Palmtree',
    color: '#f59e0b',
    is_completed: true,
  },
];

export const INITIAL_PROFILE: UserProfile = {
  id: 'demo-user',
  email: 'demo@fintrack.et',
  full_name: 'Abebe Bikila',
  avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  currency: 'ETB',
  monthly_income_target: 70000,
};

export const INITIAL_NOTIFICATION_PREFS: NotificationPreferences = {
  daily_reminder: true,
  overspend_alert: true,
  bill_reminder: true,
  weekly_digest: false,
};

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set, get) => ({
      transactions: INITIAL_DEMO_TRANSACTIONS,
      budgets: INITIAL_DEMO_BUDGETS,
      savingsGoals: INITIAL_DEMO_SAVINGS,
      savingsTransfers: [],
      profile: INITIAL_PROFILE,
      notificationPreferences: INITIAL_NOTIFICATION_PREFS,
      toasts: [],
      isLoading: false,
      isSupabaseSynced: false,
      isQuickAddOpen: false,

      searchQuery: '',
      selectedCategoryFilter: 'ALL',
      selectedTypeFilter: 'ALL',
      selectedPaymentFilter: 'ALL',

      setQuickAddOpen: (open) => set({ isQuickAddOpen: open }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setSelectedCategoryFilter: (selectedCategoryFilter) => set({ selectedCategoryFilter }),
      setSelectedTypeFilter: (selectedTypeFilter) => set({ selectedTypeFilter }),
      setSelectedPaymentFilter: (selectedPaymentFilter) => set({ selectedPaymentFilter }),

      addToast: (toast) => {
        const id = 'toast-' + Math.random().toString(36).substring(2, 9);
        set((state) => ({
          toasts: [...state.toasts, { ...toast, id }],
        }));

        setTimeout(() => {
          get().removeToast(id);
        }, 4500);
      },

      removeToast: (id) => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      },

      addTransaction: async (txData) => {
        const newTx: Transaction = {
          ...txData,
          id: 'tx-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
          created_at: new Date().toISOString(),
        };

        set((state) => ({
          transactions: [newTx, ...state.transactions],
        }));

        const supabase = getSupabaseClient();
        if (supabase && isSupabaseConfigured()) {
          try {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
              await supabase.from('transactions').insert({
                user_id: user.id,
                amount: newTx.amount,
                type: newTx.type,
                category: newTx.category,
                payment_method: newTx.payment_method,
                description: newTx.description,
                notes: newTx.notes,
                date: newTx.date,
                receipt_url: newTx.receipt_url,
              });
            }
          } catch (err) {
            console.error('Supabase transaction insert failed:', err);
          }
        }

        get().addToast({
          type: 'success',
          title: 'Transaction Logged',
          message: `${newTx.description} (${newTx.amount.toLocaleString()} ETB) was saved.`,
        });

        return newTx;
      },

      editTransaction: async (id, updates) => {
        set((state) => ({
          transactions: state.transactions.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        }));

        const supabase = getSupabaseClient();
        if (supabase && isSupabaseConfigured()) {
          try {
            await supabase.from('transactions').update(updates).eq('id', id);
          } catch (err) {
            console.error('Supabase transaction update failed:', err);
          }
        }

        get().addToast({
          type: 'info',
          title: 'Transaction Updated',
          message: 'Changes saved successfully.',
        });
      },

      deleteTransaction: async (id) => {
        const tx = get().transactions.find((t) => t.id === id);
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id),
        }));

        const supabase = getSupabaseClient();
        if (supabase && isSupabaseConfigured()) {
          try {
            await supabase.from('transactions').delete().eq('id', id);
          } catch (err) {
            console.error('Supabase transaction delete failed:', err);
          }
        }

        get().addToast({
          type: 'warning',
          title: 'Transaction Deleted',
          message: tx ? `${tx.description} was removed.` : 'Transaction deleted.',
        });
      },

      importTransactions: async (newTxs) => {
        const formatted: Transaction[] = newTxs.map((t, idx) => ({
          ...t,
          id: `tx-import-${Date.now()}-${idx}`,
          created_at: new Date().toISOString(),
        }));

        set((state) => ({
          transactions: [...formatted, ...state.transactions],
        }));

        get().addToast({
          type: 'success',
          title: 'Import Successful',
          message: `Imported ${formatted.length} transactions from file.`,
        });

        return formatted.length;
      },

      addBudget: async (budgetData) => {
        const newBudget: Budget = {
          ...budgetData,
          id: 'b-' + Date.now(),
          created_at: new Date().toISOString(),
        };

        set((state) => ({
          budgets: [...state.budgets.filter((b) => b.category !== newBudget.category), newBudget],
        }));

        get().addToast({
          type: 'success',
          title: 'Budget Created',
          message: `Monthly limit for ${newBudget.category} set to ${newBudget.limit_amount.toLocaleString()} ETB.`,
        });
      },

      updateBudget: async (id, updates) => {
        set((state) => ({
          budgets: state.budgets.map((b) => (b.id === id ? { ...b, ...updates } : b)),
        }));

        get().addToast({
          type: 'info',
          title: 'Budget Updated',
          message: 'Spending limit modified.',
        });
      },

      deleteBudget: async (id) => {
        set((state) => ({
          budgets: state.budgets.filter((b) => b.id !== id),
        }));

        get().addToast({
          type: 'warning',
          title: 'Budget Removed',
          message: 'Category limit has been deleted.',
        });
      },

      addSavingsGoal: async (goalData) => {
        const newGoal: SavingsGoal = {
          ...goalData,
          id: 'sg-' + Date.now(),
          current_amount: 0,
          is_completed: false,
          created_at: new Date().toISOString(),
        };

        set((state) => ({
          savingsGoals: [...state.savingsGoals, newGoal],
        }));

        get().addToast({
          type: 'success',
          title: 'Savings Goal Started',
          message: `Target set: ${newGoal.title} (${newGoal.target_amount.toLocaleString()} ETB)`,
        });
      },

      updateSavingsGoal: async (id, updates) => {
        set((state) => ({
          savingsGoals: state.savingsGoals.map((g) => {
            if (g.id === id) {
              const updated = { ...g, ...updates };
              if (updated.current_amount >= updated.target_amount) {
                updated.is_completed = true;
              }
              return updated;
            }
            return g;
          }),
        }));
      },

      deleteSavingsGoal: async (id) => {
        set((state) => ({
          savingsGoals: state.savingsGoals.filter((g) => g.id !== id),
        }));

        get().addToast({
          type: 'warning',
          title: 'Goal Removed',
          message: 'Savings target deleted.',
        });
      },

      transferToSavings: async (goalId, amount, sourcePayment, note) => {
        const goal = get().savingsGoals.find((g) => g.id === goalId);
        if (!goal) return;

        const newCurrent = goal.current_amount + amount;
        const isCompleted = newCurrent >= goal.target_amount;

        // 1. Update Goal Amount
        set((state) => ({
          savingsGoals: state.savingsGoals.map((g) =>
            g.id === goalId
              ? { ...g, current_amount: newCurrent, is_completed: isCompleted }
              : g
          ),
          // 2. Add savings transfer log
          savingsTransfers: [
            {
              id: 'st-' + Date.now(),
              goal_id: goalId,
              amount,
              source_payment_method: sourcePayment,
              note: note || `Transfer to ${goal.title}`,
              transfer_date: format(new Date(), 'yyyy-MM-dd'),
            },
            ...state.savingsTransfers,
          ],
        }));

        // 3. Log a ledger transaction for this transfer
        await get().addTransaction({
          type: 'transfer',
          amount,
          category: 'Savings & Investment',
          payment_method: sourcePayment,
          description: `Savings Transfer: ${goal.title}`,
          notes: note || 'Moved funds into savings bucket',
          date: format(new Date(), 'yyyy-MM-dd'),
        });

        get().addToast({
          type: 'success',
          title: 'Funds Transferred!',
          message: `Added ${amount.toLocaleString()} ETB to "${goal.title}".`,
        });
      },

      updateProfile: async (updates) => {
        set((state) => ({
          profile: { ...state.profile, ...updates },
        }));

        get().addToast({
          type: 'success',
          title: 'Profile Updated',
          message: 'Your settings have been saved.',
        });
      },

      updateNotificationPreferences: async (prefs) => {
        set((state) => ({
          notificationPreferences: { ...state.notificationPreferences, ...prefs },
        }));

        get().addToast({
          type: 'info',
          title: 'Notification Settings',
          message: 'Alert preferences updated.',
        });
      },

      syncWithSupabase: async () => {
        const supabase = getSupabaseClient();
        if (!supabase || !isSupabaseConfigured()) {
          get().addToast({
            type: 'warning',
            title: 'Supabase Not Configured',
            message: 'Running in Local Demo Mode. Configure keys in Settings.',
          });
          return;
        }

        set({ isLoading: true });
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            set({ isLoading: false, isSupabaseSynced: false });
            return;
          }

          // Fetch transactions
          const { data: txData, error: txErr } = await supabase
            .from('transactions')
            .select('*')
            .order('date', { ascending: false });

          // Fetch budgets
          const { data: bData } = await supabase.from('budgets').select('*');
          
          // Fetch savings goals
          const { data: sgData } = await supabase.from('savings_goals').select('*');

          if (txData && !txErr) {
            set({
              transactions: txData.map((t) => ({
                id: t.id,
                amount: Number(t.amount),
                type: t.type,
                category: t.category,
                payment_method: t.payment_method,
                description: t.description,
                notes: t.notes,
                date: t.date,
                receipt_url: t.receipt_url,
                created_at: t.created_at,
              })),
            });
          }

          if (bData) {
            set({
              budgets: bData.map((b) => ({
                id: b.id,
                category: b.category,
                limit_amount: Number(b.limit_amount),
                period: b.period,
                alert_threshold: b.alert_threshold,
              })),
            });
          }

          if (sgData) {
            set({
              savingsGoals: sgData.map((g) => ({
                id: g.id,
                title: g.title,
                target_amount: Number(g.target_amount),
                current_amount: Number(g.current_amount),
                target_date: g.target_date,
                category: g.category,
                icon: g.icon,
                color: g.color,
                is_completed: g.is_completed,
              })),
            });
          }

          set({ isSupabaseSynced: true });
          get().addToast({
            type: 'success',
            title: 'Cloud Synced',
            message: 'Successfully synced with your Supabase database.',
          });
        } catch (err) {
          console.error('Supabase sync error:', err);
          get().addToast({
            type: 'error',
            title: 'Sync Failed',
            message: 'Could not connect to Supabase.',
          });
        } finally {
          set({ isLoading: false });
        }
      },

      resetToDemoData: () => {
        set({
          transactions: INITIAL_DEMO_TRANSACTIONS,
          budgets: INITIAL_DEMO_BUDGETS,
          savingsGoals: INITIAL_DEMO_SAVINGS,
          savingsTransfers: [],
          profile: INITIAL_PROFILE,
          notificationPreferences: INITIAL_NOTIFICATION_PREFS,
        });

        get().addToast({
          type: 'info',
          title: 'Demo Data Restored',
          message: 'Sample transactions and budgets reloaded.',
        });
      },

      // Calculations
      getTotalBalance: () => {
        const { transactions } = get();
        return transactions.reduce((acc, tx) => {
          if (tx.type === 'income') return acc + tx.amount;
          if (tx.type === 'expense' || tx.type === 'transfer') return acc - tx.amount;
          return acc;
        }, 0);
      },

      getCurrentMonthIncome: () => {
        const { transactions } = get();
        const startMonth = startOfMonth(new Date());

        return transactions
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
      },

      getCurrentMonthExpenses: () => {
        const { transactions } = get();
        const startMonth = startOfMonth(new Date());

        return transactions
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
      },

      getCategorySpending: (category) => {
        const { transactions } = get();
        const startMonth = startOfMonth(new Date());

        return transactions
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
      },

      getOverspentBudgets: () => {
        const { budgets } = get();
        const results: { budget: Budget; spent: number; percent: number }[] = [];

        budgets.forEach((budget) => {
          const spent = get().getCategorySpending(budget.category);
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
      },
    }),
    {
      name: 'fintrack-storage-v1',
      partialize: (state) => ({
        transactions: state.transactions,
        budgets: state.budgets,
        savingsGoals: state.savingsGoals,
        savingsTransfers: state.savingsTransfers,
        profile: state.profile,
        notificationPreferences: state.notificationPreferences,
      }),
    }
  )
);
