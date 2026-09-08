import { useFinanceStore } from '../../store/useFinanceStore';
import { formatETB } from '../../lib/utils';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { format } from 'date-fns';

export function MiniCashFlow() {
  const { getCurrentMonthIncome, getCurrentMonthExpenses } = useFinanceStore();

  const currentMonthIncome = getCurrentMonthIncome();
  const currentMonthExpenses = getCurrentMonthExpenses();
  const currentMonthName = format(new Date(), 'MMMM yyyy');

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Monthly Cash-Flow ({currentMonthName})
        </h3>
        <span className="text-[11px] text-slate-400">Current Month</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Total Income Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-emerald-950/30 border border-emerald-500/25 relative overflow-hidden transition-all hover:border-emerald-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-400">Total Inflow</span>
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono text-emerald-300">
              +{formatETB(currentMonthIncome)}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              All salary, freelance & business deposits
            </p>
          </div>
        </div>

        {/* Total Expenses Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-rose-950/30 border border-rose-500/25 relative overflow-hidden transition-all hover:border-rose-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-400">Total Outflow</span>
            <div className="p-2 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/30">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono text-rose-300">
              -{formatETB(currentMonthExpenses)}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Bills, rent, food, transport & transfers
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
