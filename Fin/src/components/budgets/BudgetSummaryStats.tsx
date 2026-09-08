import { formatETB } from '../../lib/utils';
import { PieChart, DollarSign, AlertCircle, CheckCircle2, TrendingUp } from 'lucide-react';
import type { Budget } from '../../types';

interface BudgetSummaryStatsProps {
  budgets: Budget[];
  getCategorySpending: (category: string) => number;
}

export function BudgetSummaryStats({ budgets, getCategorySpending }: BudgetSummaryStatsProps) {
  const totalLimit = budgets.reduce((sum, b) => sum + b.limit_amount, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + getCategorySpending(b.category), 0);
  const remainingBudget = totalLimit - totalSpent;
  const overallPercent = totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0;

  const getStatusColor = () => {
    if (overallPercent >= 100) return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
    if (overallPercent >= 80) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {/* Total Budget Allocated */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Total Monthly Cap</span>
          <PieChart className="w-4 h-4 text-slate-400" />
        </div>
        <div className="text-xl sm:text-2xl font-bold font-mono text-slate-100 truncate">
          {formatETB(totalLimit, false)}
        </div>
        <div className="text-[11px] text-slate-400">
          Across {budgets.length} budgeted categories
        </div>
      </div>

      {/* Total Spent */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Total Spent So Far</span>
          <DollarSign className="w-4 h-4 text-teal-400" />
        </div>
        <div className="text-xl sm:text-2xl font-bold font-mono text-slate-100 truncate">
          {formatETB(totalSpent, false)}
        </div>
        <div className="text-[11px] text-slate-400">
          Current month expenditures
        </div>
      </div>

      {/* Remaining Buffer */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Remaining Buffer</span>
          {remainingBudget >= 0 ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400" />
          )}
        </div>
        <div className={`text-xl sm:text-2xl font-bold font-mono truncate ${remainingBudget >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
          {remainingBudget >= 0 ? formatETB(remainingBudget, false) : `-${formatETB(Math.abs(remainingBudget), false)}`}
        </div>
        <div className="text-[11px] text-slate-400">
          {remainingBudget >= 0 ? 'Available before exceeding' : 'Over total allocated budget'}
        </div>
      </div>

      {/* Overall Utilization */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Budget Burn Rate</span>
          <TrendingUp className="w-4 h-4 text-teal-400" />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xl sm:text-2xl font-bold font-mono text-slate-100">
            {overallPercent}%
          </span>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusColor()}`}>
            {overallPercent >= 100 ? 'Exceeded' : overallPercent >= 80 ? 'Caution' : 'Safe'}
          </span>
        </div>
        <div className="text-[11px] text-slate-400">
          Of overall monthly budget spent
        </div>
      </div>
    </div>
  );
}
