import { useFinance } from '../../context/FinanceContext';
import { useAuth } from '../../context/AuthContext';
import { formatETB } from '../../lib/utils';
import { 
  Wallet, 
  ShieldCheck, 
  TrendingUp 
} from 'lucide-react';

export function TotalBalanceCard() {
  const { getTotalBalance, getCurrentMonthIncome, getCurrentMonthExpenses } = useFinance();
  const { profile } = useAuth();

  const totalBalance = getTotalBalance();
  const currentMonthIncome = getCurrentMonthIncome();
  const currentMonthExpenses = getCurrentMonthExpenses();
  const netMonthly = currentMonthIncome - currentMonthExpenses;
  const savingsRate = currentMonthIncome > 0 ? Math.max(0, Math.round((netMonthly / currentMonthIncome) * 100)) : 0;

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 border border-emerald-500/30 p-6 lg:p-8 shadow-2xl shadow-emerald-950/30">
      {/* Background Decorative Rings */}
      <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -left-16 -bottom-16 w-64 h-64 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Left: Net Worth Balance */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <Wallet className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Net Balance (Net Worth)
            </span>
          </div>

          <div className="space-y-1">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-100 font-mono">
              {formatETB(totalBalance)}
            </h2>
            <p className="text-xs text-slate-400 flex items-center gap-1.5">
              <span>Primary Currency:</span>
              <span className="font-semibold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                {profile?.currency || 'ETB'} (Ethiopian Birr)
              </span>
            </p>
          </div>
        </div>

        {/* Right: Health Metrics Badges */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 shrink-0">
          {/* Monthly Net Flow */}
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              <span>Month Net Flow</span>
            </div>
            <div className={`text-base sm:text-lg font-bold font-mono ${netMonthly >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {netMonthly >= 0 ? '+' : ''}{formatETB(netMonthly)}
            </div>
            <div className="text-[11px] text-slate-400">
              {netMonthly >= 0 ? 'Surplus this month' : 'Deficit this month'}
            </div>
          </div>

          {/* Savings Rate */}
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
              <span>Savings Rate</span>
            </div>
            <div className="text-base sm:text-lg font-bold font-mono text-teal-400">
              {savingsRate}%
            </div>
            <div className="text-[11px] text-slate-400">
              Of earned income saved
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
