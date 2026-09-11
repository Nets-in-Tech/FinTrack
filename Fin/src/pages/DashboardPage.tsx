import { TotalBalanceCard } from '../components/dashboard/TotalBalanceCard';
import { MiniCashFlow } from '../components/dashboard/MiniCashFlow';
import { CategoryDonutChart } from '../components/dashboard/CategoryDonutChart';
import { RecentTransactions } from '../components/dashboard/RecentTransactions';
import { BudgetAlertBanner } from '../components/dashboard/BudgetAlertBanner';
import { useSavings } from '../hooks/useSavings';
import { useUI } from '../context/UIContext';
import { PlusCircle, Target, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export function DashboardPage() {
  const { savingsGoals } = useSavings();
  const { setQuickAddOpen } = useUI();

  const activeSavings = savingsGoals.filter((g) => !g.is_completed);

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto">
      {/* 1. Overspent Alerts (if any) */}
      <BudgetAlertBanner />

      {/* 2. Total Balance Card (Net Worth in ETB) */}
      <TotalBalanceCard />

      {/* 3. Mini Cash-Flow Summary (Side-by-Side Inflow & Outflow for Current Month) */}
      <MiniCashFlow />

      {/* 4. Main 2-Column Analytics & Ledger Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Columns: Donut Chart & Savings Highlights */}
        <div className="lg:col-span-6 space-y-6">
          <CategoryDonutChart />

          {/* Quick Savings Preview Tile */}
          <div className="glass-panel rounded-3xl p-5 border border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-500/15 text-blue-400 border border-blue-500/30">
                  <Target className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-100">Savings Target Trackers</h4>
                  <p className="text-[11px] text-slate-400">Goals in progress</p>
                </div>
              </div>
              <Link
                to="/dashboard/savings"
                className="text-xs font-semibold text-blue-400 hover:text-blue-300"
              >
                View All ({savingsGoals.length}) →
              </Link>
            </div>

            <div className="space-y-2">
              {activeSavings.slice(0, 2).map((goal) => {
                const percent = Math.min(100, Math.round((goal.current_amount / goal.target_amount) * 100));
                return (
                  <div
                    key={goal.id}
                    className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800/60 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-200">{goal.title}</span>
                      <span className="font-bold text-blue-400">{percent}%</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-teal-400 h-full rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>{goal.current_amount.toLocaleString()} ETB</span>
                      <span>Target: {goal.target_amount.toLocaleString()} ETB</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 6 Columns: 5 Most Recent Transactions */}
        <div className="lg:col-span-6 space-y-6">
          <RecentTransactions />

          {/* Action Callout Bar */}
          <div className="p-5 rounded-3xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-teal-950/40 border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-100">Need to record a payment?</h4>
                <p className="text-[11px] text-slate-400">
                  Log your telebirr transfers, CBE deposits, or cash spending.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setQuickAddOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold text-xs border border-emerald-500/30 flex items-center justify-center gap-2 transition-all shrink-0 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Log Now</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
