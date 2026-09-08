import { formatETB } from '../../lib/utils';
import { AlertCircle, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';
import type { Budget } from '../../types';

interface OverspentAlertsSectionProps {
  overspentBudgets: { budget: Budget; spent: number; percent: number }[];
  onScrollToBudget?: (categoryId: string) => void;
}

export function OverspentAlertsSection({ overspentBudgets }: OverspentAlertsSectionProps) {
  const blownBudgets = overspentBudgets.filter((b) => b.percent >= 100);
  const cautionBudgets = overspentBudgets.filter((b) => b.percent < 100 && b.percent >= 80);

  if (overspentBudgets.length === 0) {
    return (
      <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-emerald-200">
              All Budgets Are Healthy!
            </h4>
            <p className="text-[11px] text-slate-300 mt-0.5">
              No categories have exceeded spending boundaries this month. Great job managing your Birr!
            </p>
          </div>
        </div>
        <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/15 px-2.5 py-1 rounded-full border border-emerald-500/30 hidden sm:inline-block">
          100% Safe
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 text-rose-400" />
          Spending Boundary Alerts ({overspentBudgets.length})
        </span>
        <span className="text-[11px] text-slate-400">Requires Attention</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Blown Budgets (Red) */}
        {blownBudgets.map(({ budget, spent, percent }) => {
          const overAmount = spent - budget.limit_amount;
          return (
            <div
              key={budget.id}
              className="p-4 rounded-2xl bg-gradient-to-r from-rose-950/50 via-slate-900 to-rose-950/30 border border-rose-500/40 space-y-2 relative overflow-hidden"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 shrink-0">
                    <AlertCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-rose-200">
                      {budget.category} <span className="text-rose-400">({Math.round(percent)}%)</span>
                    </h4>
                    <span className="text-[10px] font-semibold text-rose-400 uppercase tracking-wide">
                      Budget Exceeded
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs font-bold font-mono text-rose-300">
                    +{formatETB(overAmount)}
                  </div>
                  <div className="text-[10px] text-slate-400">over limit</div>
                </div>
              </div>

              <div className="text-[11px] text-slate-300 pt-1 border-t border-rose-500/20 flex items-center justify-between">
                <span>Spent {formatETB(spent)} of {formatETB(budget.limit_amount)} limit</span>
                <span className="text-[10px] font-bold text-rose-400 bg-rose-500/20 px-2 py-0.5 rounded-md">
                  Blown
                </span>
              </div>
            </div>
          );
        })}

        {/* Caution Budgets (Yellow) */}
        {cautionBudgets.map(({ budget, spent, percent }) => {
          const remainingAmount = budget.limit_amount - spent;
          return (
            <div
              key={budget.id}
              className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-amber-950/20 border border-amber-500/40 space-y-2 relative overflow-hidden"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-amber-200">
                      {budget.category} <span className="text-amber-400">({Math.round(percent)}%)</span>
                    </h4>
                    <span className="text-[10px] font-semibold text-amber-400 uppercase tracking-wide">
                      Near Limit (≥80%)
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs font-bold font-mono text-amber-300">
                    {formatETB(remainingAmount)}
                  </div>
                  <div className="text-[10px] text-slate-400">left to spend</div>
                </div>
              </div>

              <div className="text-[11px] text-slate-300 pt-1 border-t border-amber-500/20 flex items-center justify-between">
                <span>Spent {formatETB(spent)} of {formatETB(budget.limit_amount)} limit</span>
                <span className="text-[10px] font-bold text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded-md">
                  Caution Zone
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
