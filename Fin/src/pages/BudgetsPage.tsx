import { PieChart, AlertTriangle } from 'lucide-react';
import { useFinanceStore } from '../store/useFinanceStore';
import { ProgressBar } from '../components/ui/ProgressBar';
import { formatETB } from '../lib/utils';
import { BudgetAlertBanner } from '../components/dashboard/BudgetAlertBanner';

export function BudgetsPage() {
  const { budgets, getCategorySpending } = useFinanceStore();

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <BudgetAlertBanner />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900/80 border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <PieChart className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">Budgets & Limits</h2>
            <p className="text-xs text-slate-400">Monthly category spending caps & alert thresholds</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {budgets.map((b) => {
          const spent = getCategorySpending(b.category);
          const percent = b.limit_amount > 0 ? (spent / b.limit_amount) * 100 : 0;
          return (
            <div key={b.id} className="glass-panel rounded-2xl p-5 border border-slate-800/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-200">{b.category}</span>
                <span className={`text-xs font-bold ${percent >= 100 ? 'text-rose-400' : percent >= 80 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {Math.round(percent)}%
                </span>
              </div>
              <ProgressBar percentage={percent} size="md" />
              <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                <span>Spent: {formatETB(spent)}</span>
                <span>Limit: {formatETB(b.limit_amount)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
