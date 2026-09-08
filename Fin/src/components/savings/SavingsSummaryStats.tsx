import { formatETB } from '../../lib/utils';
import { Target, PiggyBank, CheckCircle2, TrendingUp } from 'lucide-react';
import type { SavingsGoal } from '../../types';

interface SavingsSummaryStatsProps {
  savingsGoals: SavingsGoal[];
}

export function SavingsSummaryStats({ savingsGoals }: SavingsSummaryStatsProps) {
  const totalTarget = savingsGoals.reduce((sum, g) => sum + g.target_amount, 0);
  const totalSaved = savingsGoals.reduce((sum, g) => sum + g.current_amount, 0);
  const overallProgress = totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0;
  const completedCount = savingsGoals.filter((g) => g.is_completed || g.current_amount >= g.target_amount).length;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {/* Total Saved */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-emerald-500/20 space-y-1">
        <div className="flex items-center justify-between text-xs text-emerald-400">
          <span>Total Saved So Far</span>
          <PiggyBank className="w-4 h-4 text-emerald-400" />
        </div>
        <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-300 truncate">
          {formatETB(totalSaved, false)}
        </div>
        <div className="text-[11px] text-slate-400">
          Secured across savings buckets
        </div>
      </div>

      {/* Total Target Needed */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Total Goals Target</span>
          <Target className="w-4 h-4 text-blue-400" />
        </div>
        <div className="text-xl sm:text-2xl font-bold font-mono text-slate-100 truncate">
          {formatETB(totalTarget, false)}
        </div>
        <div className="text-[11px] text-slate-400">
          Across {savingsGoals.length} total targets
        </div>
      </div>

      {/* Overall Progress Percentage */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Overall Completion</span>
          <TrendingUp className="w-4 h-4 text-teal-400" />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xl sm:text-2xl font-bold font-mono text-teal-400">
            {overallProgress}%
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-300 border border-teal-500/30">
            {formatETB(totalTarget - totalSaved, false)} left
          </span>
        </div>
        <div className="text-[11px] text-slate-400">
          Average milestone completion
        </div>
      </div>

      {/* Completed Goals Count */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Goals Achieved</span>
          <CheckCircle2 className="w-4 h-4 text-amber-400" />
        </div>
        <div className="text-xl sm:text-2xl font-bold font-mono text-amber-300">
          {completedCount} of {savingsGoals.length}
        </div>
        <div className="text-[11px] text-slate-400">
          Targets 100% funded & completed
        </div>
      </div>
    </div>
  );
}
