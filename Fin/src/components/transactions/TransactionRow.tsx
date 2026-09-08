import { 
  formatETB, 
  PAYMENT_METHODS, 
  EXPENSE_CATEGORIES, 
  INCOME_CATEGORIES 
} from '../../lib/utils';
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  Utensils, 
  Home, 
  Bus, 
  Wifi, 
  Film, 
  HeartPulse, 
  GraduationCap, 
  ShoppingBag, 
  Users, 
  PiggyBank, 
  Briefcase, 
  Laptop, 
  Store, 
  TrendingUp, 
  Gift, 
  HelpCircle, 
  FileText, 
  Edit3, 
  Trash2,
  Paperclip
} from 'lucide-react';
import type { Transaction, PaymentMethod } from '../../types';

interface TransactionRowProps {
  transaction: Transaction;
  onEdit: (t: Transaction) => void;
  onDelete: (id: string) => void;
  onViewReceipt: (t: Transaction) => void;
}

export function TransactionRow({
  transaction,
  onEdit,
  onDelete,
  onViewReceipt,
}: TransactionRowProps) {
  const isIncome = transaction.type === 'income';

  const getCategoryIcon = (categoryName: string, type: string) => {
    const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    const cat = list.find((c) => c.name.toLowerCase() === categoryName.toLowerCase());
    const iconName = cat?.icon;

    switch (iconName) {
      case 'Utensils': return <Utensils className="w-4 h-4" />;
      case 'Home': return <Home className="w-4 h-4" />;
      case 'Bus': return <Bus className="w-4 h-4" />;
      case 'Wifi': return <Wifi className="w-4 h-4" />;
      case 'Film': return <Film className="w-4 h-4" />;
      case 'HeartPulse': return <HeartPulse className="w-4 h-4" />;
      case 'GraduationCap': return <GraduationCap className="w-4 h-4" />;
      case 'ShoppingBag': return <ShoppingBag className="w-4 h-4" />;
      case 'Users': return <Users className="w-4 h-4" />;
      case 'PiggyBank': return <PiggyBank className="w-4 h-4" />;
      case 'Briefcase': return <Briefcase className="w-4 h-4" />;
      case 'Laptop': return <Laptop className="w-4 h-4" />;
      case 'Store': return <Store className="w-4 h-4" />;
      case 'TrendingUp': return <TrendingUp className="w-4 h-4" />;
      case 'Gift': return <Gift className="w-4 h-4" />;
      default: return type === 'income' ? <ArrowUpRight className="w-4 h-4" /> : <HelpCircle className="w-4 h-4" />;
    }
  };

  const getPaymentBadge = (method: PaymentMethod) => {
    const meta = PAYMENT_METHODS.find((p) => p.id === method) || PAYMENT_METHODS[0];
    return (
      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${meta.badgeColor} ${meta.bgSoft}`}>
        {meta.label}
      </span>
    );
  };

  return (
    <div className="flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700/90 transition-all duration-150 group">
      {/* Left: Category Icon & Details */}
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <div
          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center shrink-0 border shadow-inner ${
            isIncome
              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
              : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
          }`}
        >
          {getCategoryIcon(transaction.category, transaction.type)}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-bold text-slate-100 truncate">
              {transaction.description}
            </span>
            {transaction.receipt_url && (
              <button
                type="button"
                onClick={() => onViewReceipt(transaction)}
                className="p-1 rounded bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/30 shrink-0"
                title="View attached receipt"
              >
                <Paperclip className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-1">
            {getPaymentBadge(transaction.payment_method)}
            <span className="text-[11px] text-slate-400">
              {transaction.category}
            </span>
            {transaction.notes && (
              <span className="text-[10px] text-slate-400 truncate max-w-[160px] hidden md:inline">
                • {transaction.notes}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right: Amount & Action Buttons */}
      <div className="flex items-center gap-3 sm:gap-5 shrink-0 ml-3">
        <div className="text-right">
          <div
            className={`text-sm sm:text-base font-bold font-mono tracking-tight ${
              isIncome ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {isIncome ? '+' : '-'}{formatETB(transaction.amount)}
          </div>
          <div className="text-[10px] text-slate-400 capitalize">
            {transaction.type}
          </div>
        </div>

        {/* Row Actions */}
        <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={() => onEdit(transaction)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
            title="Edit Transaction"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(transaction.id)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Delete Transaction"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
