import { formatETB, EXPENSE_CATEGORIES } from '../../lib/utils';
import { ProgressBar } from '../ui/ProgressBar';
import { 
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
  HelpCircle, 
  Edit3, 
  Trash2, 
  Plus, 
  Calendar 
} from 'lucide-react';
import { getDaysInMonth, getDate } from 'date-fns';
import type { Budget } from '../../types';

interface BudgetCardProps {
  budget: Budget;
  spent: number;
  onEdit: (b: Budget) => void;
  onDelete: (id: string) => void;
  onQuickAdd: (category: string) => void;
}

export function BudgetCard({
  budget,
  spent,
  onEdit,
  onDelete,
  onQuickAdd,
}: BudgetCardProps) {
  const percent = budget.limit_amount > 0 ? (spent / budget.limit_amount) * 100 : 0;
  const remaining = budget.limit_amount - spent;
  const isOverspent = percent >= 100;
  const isCaution = percent >= (budget.alert_threshold || 80) && !isOverspent;

  // Days left in current month calculation
  const totalDays = getDaysInMonth(new Date());
  const currentDay = getDate(new Date());
  const daysLeft = Math.max(1, totalDays - currentDay + 1);
  const dailyRemaining = remaining > 0 ? Math.round(remaining / daysLeft) : 0;

  const getCategoryIcon = (categoryName: string) => {
    const cat = EXPENSE_CATEGORIES.find((c) => c.name.toLowerCase() === categoryName.toLowerCase());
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
      default: return <HelpCircle className="w-4 h-4" />;
    }
  };

  const getStatusBadge = () => {
    if (isOverspent) {
      return (
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30">
          Blown by {formatETB(Math.abs(remaining), false)}
        </span>
      );
    }
    if (isCaution) {
      return (
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
          Caution ({Math.round(percent)}%)
        </span>
      );
    }
    return (
      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
        On Track
      </span>
    );
  };

  return (
    <div
      className={`glass-panel rounded-3xl p-5 border transition-all duration-200 relative overflow-hidden space-y-4 hover:border-slate-700/80 ${
        isOverspent
          ? 'border-rose-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-rose-950/20'
          : isCaution
          ? 'border-amber-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/20'
          : 'border-slate-800/80'
      }`}
    >
      {/* Top Row: Category & Status */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border ${
              isOverspent
                ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                : isCaution
                ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
            }`}
          >
            {getCategoryIcon(budget.category)}
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-100">{budget.category}</h4>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[11px] text-slate-400 capitalize">{budget.period} limit</span>
              {getStatusBadge()}
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onQuickAdd(budget.category)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-colors"
            title="Log expense in this category"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onEdit(budget)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
            title="Edit Budget"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(budget.id)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Delete Budget"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress Bar Component with Dynamic Color States */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-300">
            Spent: <span className="font-mono font-bold text-slate-100">{formatETB(spent)}</span>
          </span>
          <span className="font-mono font-bold text-slate-300">
            Cap: {formatETB(budget.limit_amount)}
          </span>
        </div>

        <ProgressBar percentage={percent} size="lg" />

        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
          <span>{Math.round(percent)}% consumed</span>
          <span className={remaining >= 0 ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
            {remaining >= 0 ? `${formatETB(remaining)} remaining` : `Over by ${formatETB(Math.abs(remaining))}`}
          </span>
        </div>
      </div>

      {/* Daily Spend Remaining Guide */}
      <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-[11px] text-slate-300">
        <div className="flex items-center gap-1.5 text-slate-400">
          <Calendar className="w-3.5 h-3.5 text-teal-400 shrink-0" />
          <span>Daily Pace ({daysLeft} days left):</span>
        </div>
        <div className="font-bold font-mono">
          {remaining > 0 ? (
            <span className="text-emerald-400">~{formatETB(dailyRemaining, false)} / day</span>
          ) : (
            <span className="text-rose-400">0 ETB (Limit reached)</span>
          )}
        </div>
      </div>
    </div>
  );
}
