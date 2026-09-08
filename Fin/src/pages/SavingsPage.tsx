import { Target } from 'lucide-react';
import { useFinanceStore } from '../store/useFinanceStore';
import { formatETB } from '../lib/utils';
import { ProgressBar } from '../components/ui/ProgressBar';

export function SavingsPage() {
  const { savingsGoals } = useFinanceStore();

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900/80 border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-blue-500/15 text-blue-400 border border-blue-500/30">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">Savings Goals</h2>
            <p className="text-xs text-slate-400">Track target funds and dedicated savings buckets</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {savingsGoals.map((g) => {
          const percent = Math.min(100, Math.round((g.current_amount / g.target_amount) * 100));
          return (
            <div key={g.id} className="glass-panel rounded-2xl p-5 border border-slate-800/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-200">{g.title}</span>
                <span className="text-xs font-bold text-blue-400">{percent}%</span>
              </div>
              <ProgressBar percentage={percent} size="md" forceColor="bg-gradient-to-r from-blue-500 to-teal-400" />
              <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                <span>{formatETB(g.current_amount)}</span>
                <span>Goal: {formatETB(g.target_amount)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
