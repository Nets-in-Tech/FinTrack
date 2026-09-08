import { Link } from 'react-router-dom';
import { useFinanceStore } from '../../store/useFinanceStore';
import { 
  formatETB, 
  formatTransactionDate, 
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
  ChevronRight,
  Receipt
} from 'lucide-react';
import type { PaymentMethod } from '../../types';

export function RecentTransactions() {
  const { transactions } = useFinanceStore();

  const recentList = transactions.slice(0, 5);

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
    <div className="glass-panel rounded-3xl p-6 border border-slate-800/80 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-teal-500/15 text-teal-400 border border-teal-500/30">
            <Receipt className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100">Recent Transactions</h3>
            <p className="text-[11px] text-slate-400">Latest activity in your Birr accounts</p>
          </div>
        </div>

        <Link
          to="/dashboard/transactions"
          className="flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors group"
        >
          <span>View All ({transactions.length})</span>
          <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {recentList.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          No transactions recorded yet. Click "Log Entry" to start!
        </div>
      ) : (
        <div className="space-y-2.5">
          {recentList.map((tx) => {
            const isIncome = tx.type === 'income';
            return (
              <div
                key={tx.id}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/70 hover:border-slate-700/80 transition-all duration-150"
              >
                {/* Left: Category Icon & Title */}
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                      isIncome
                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                        : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                    }`}
                  >
                    {getCategoryIcon(tx.category, tx.type)}
                  </div>

                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-100 truncate">
                      {tx.description}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      {getPaymentBadge(tx.payment_method)}
                      <span className="text-[11px] text-slate-400">
                        {formatTransactionDate(tx.date)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Formatted Amount */}
                <div className="text-right shrink-0 ml-3">
                  <div
                    className={`text-sm font-bold font-mono ${
                      isIncome ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {isIncome ? '+' : '-'}{formatETB(tx.amount)}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {tx.category}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
