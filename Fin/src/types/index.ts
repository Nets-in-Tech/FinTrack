export type TransactionType = 'income' | 'expense' | 'transfer';

export type PaymentMethod = 
  | 'telebirr'
  | 'CBE'
  | 'Cash'
  | 'Chapa'
  | 'Awash Bank'
  | 'Dashen Bank'
  | 'Bank of Abyssinia'
  | 'Other';

export interface Transaction {
  id: string;
  user_id?: string;
  amount: number;
  type: TransactionType;
  category: string;
  payment_method: PaymentMethod;
  description: string;
  notes?: string;
  date: string; // YYYY-MM-DD
  receipt_url?: string;
  created_at?: string;
}

export interface Budget {
  id: string;
  user_id?: string;
  category: string;
  limit_amount: number;
  period: 'monthly' | 'weekly' | 'yearly';
  alert_threshold: number; // e.g. 80 for 80%
  created_at?: string;
}

export interface SavingsGoal {
  id: string;
  user_id?: string;
  title: string;
  target_amount: number;
  current_amount: number;
  target_date?: string;
  category?: string;
  icon?: string;
  color?: string;
  is_completed: boolean;
  created_at?: string;
}

export interface SavingsTransfer {
  id: string;
  user_id?: string;
  goal_id: string;
  amount: number;
  source_payment_method: PaymentMethod;
  note?: string;
  transfer_date: string;
  created_at?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  currency: string;
  monthly_income_target?: number;
  created_at?: string;
}

export interface NotificationPreferences {
  daily_reminder: boolean;
  overspend_alert: boolean;
  bill_reminder: boolean;
  weekly_digest: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
}

export interface CategoryInfo {
  name: string;
  icon: string;
  color: string;
  type: 'expense' | 'income' | 'both';
}
