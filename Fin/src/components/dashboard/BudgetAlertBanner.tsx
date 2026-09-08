import { useFinanceStore } from '../../store/useFinanceStore';
import { formatETB } from '../../lib/utils';
import { AlertTriangle, AlertCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function BudgetAlertBanner() {
  const { getOverspentBudgets } = useFinanceStore();
  const alerts = getOverspentBudgets();

  if (alerts.length === 0) return null;

  const blownAlerts = alerts.filter((a) => a.percent >= 100);
  const cautionAlerts = alerts.filter((a) => a.percent < 100 && a.percent >= 80);

  return (
    <div className="space-y-3">
      {blownAlerts.map(({ budget, spent, percent }) => (
        <div
          key={budget.id}
          className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-rose-200">
                Budget Exceeded: <span className="underline">{budget.category}</span> is at {Math.round(percent)}%
              </div>
              <p className="text-slate-300 mt-0.5">
                You spent <span className="font-bold text-rose-300">{formatETB(spent)}</span> out of your {formatETB(budget.limit_amount)} limit.
              </p>
            </div>
          </div>

          <Link
            to="/dashboard/budgets"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-semibold transition-colors shrink-0 w-fit"
          >
            <span>Adjust Budget</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ))}

      {cautionAlerts.map(({ budget, spent, percent }) => (
        <div
          key={budget.id}
          className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-amber-200">
                Budget Caution: <span className="underline">{budget.category}</span> reached {Math.round(percent)}%
              </div>
              <p className="text-slate-300 mt-0.5">
                Spent {formatETB(spent)} of {formatETB(budget.limit_amount)}. Approaching monthly limit.
              </p>
            </div>
          </div>

          <Link
            to="/dashboard/budgets"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-semibold transition-colors shrink-0 w-fit"
          >
            <span>View Limits</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ))}
    </div>
  );
}
