import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, isToday, isYesterday, parseISO, isThisMonth } from 'date-fns';
import type { PaymentMethod } from '../types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatETB(amount: number, includeDecimals = true): string {
  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);
  
  const formatted = new Intl.NumberFormat('en-ET', {
    minimumFractionDigits: includeDecimals ? 2 : 0,
    maximumFractionDigits: includeDecimals ? 2 : 0,
  }).format(absAmount);

  return `${isNegative ? '-' : ''}${formatted} ETB`;
}

export function formatCompactETB(amount: number): string {
  const isNegative = amount < 0;
  const abs = Math.abs(amount);
  
  if (abs >= 1_000_000) {
    return `${isNegative ? '-' : ''}${(abs / 1_000_000).toFixed(1)}M ETB`;
  }
  if (abs >= 1_000) {
    return `${isNegative ? '-' : ''}${(abs / 1_000).toFixed(1)}k ETB`;
  }
  return `${isNegative ? '-' : ''}${abs.toFixed(0)} ETB`;
}

export function formatTransactionDate(dateStr: string): string {
  try {
    const date = parseISO(dateStr);
    if (isToday(date)) return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'MMM dd, yyyy');
  } catch {
    return dateStr;
  }
}

export function isDateInCurrentMonth(dateStr: string): boolean {
  try {
    const date = parseISO(dateStr);
    return isThisMonth(date);
  } catch {
    return false;
  }
}

export const PAYMENT_METHODS: { id: PaymentMethod; label: string; badgeColor: string; bgSoft: string; iconName: string }[] = [
  { id: 'telebirr', label: 'telebirr', badgeColor: 'text-amber-400 border-amber-500/30', bgSoft: 'bg-amber-500/10', iconName: 'Smartphone' },
  { id: 'CBE', label: 'CBE (Commercial Bank)', badgeColor: 'text-purple-400 border-purple-500/30', bgSoft: 'bg-purple-500/10', iconName: 'Landmark' },
  { id: 'Cash', label: 'Cash (Physical Birr)', badgeColor: 'text-emerald-400 border-emerald-500/30', bgSoft: 'bg-emerald-500/10', iconName: 'Banknote' },
  { id: 'Chapa', label: 'Chapa / Digital', badgeColor: 'text-green-400 border-green-500/30', bgSoft: 'bg-green-500/10', iconName: 'CreditCard' },
  { id: 'Awash Bank', label: 'Awash Bank', badgeColor: 'text-blue-400 border-blue-500/30', bgSoft: 'bg-blue-500/10', iconName: 'Building2' },
  { id: 'Dashen Bank', label: 'Dashen Bank', badgeColor: 'text-indigo-400 border-indigo-500/30', bgSoft: 'bg-indigo-500/10', iconName: 'Building' },
  { id: 'Bank of Abyssinia', label: 'Bank of Abyssinia', badgeColor: 'text-yellow-400 border-yellow-500/30', bgSoft: 'bg-yellow-500/10', iconName: 'Shield' },
  { id: 'Other', label: 'Other / Wallet', badgeColor: 'text-slate-400 border-slate-500/30', bgSoft: 'bg-slate-500/10', iconName: 'Wallet' },
];

export const EXPENSE_CATEGORIES = [
  { name: 'Food & Dining', color: '#f59e0b', icon: 'Utensils' },
  { name: 'Housing & Rent', color: '#6366f1', icon: 'Home' },
  { name: 'Transportation', color: '#06b6d4', icon: 'Bus' },
  { name: 'Utilities & Internet', color: '#3b82f6', icon: 'Wifi' },
  { name: 'Entertainment & Leisure', color: '#ec4899', icon: 'Film' },
  { name: 'Healthcare & Medical', color: '#ef4444', icon: 'HeartPulse' },
  { name: 'Education & Courses', color: '#8b5cf6', icon: 'GraduationCap' },
  { name: 'Shopping & Clothes', color: '#10b981', icon: 'ShoppingBag' },
  { name: 'Family & Remittance', color: '#14b8a6', icon: 'Users' },
  { name: 'Savings & Investment', color: '#22c55e', icon: 'PiggyBank' },
  { name: 'Other Expense', color: '#94a3b8', icon: 'HelpCircle' },
];

export const INCOME_CATEGORIES = [
  { name: 'Salary & Employment', color: '#10b981', icon: 'Briefcase' },
  { name: 'Freelance & Projects', color: '#3b82f6', icon: 'Laptop' },
  { name: 'Business & Sales', color: '#f59e0b', icon: 'Store' },
  { name: 'Investment & Dividends', color: '#8b5cf6', icon: 'TrendingUp' },
  { name: 'Gifts & Allowance', color: '#ec4899', icon: 'Gift' },
  { name: 'Other Income', color: '#14b8a6', icon: 'PlusCircle' },
];

export function getCategoryMeta(categoryName: string, type: 'income' | 'expense' | 'transfer' = 'expense') {
  const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const match = list.find(c => c.name.toLowerCase() === categoryName.toLowerCase());
  if (match) return match;
  return { name: categoryName, color: '#64748b', icon: 'Tag' };
}
