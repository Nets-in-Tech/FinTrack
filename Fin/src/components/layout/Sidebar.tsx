import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Receipt, 
  PieChart, 
  Target, 
  Settings, 
  PlusCircle, 
  ShieldCheck, 
  AlertCircle,
  TrendingUp,
  Wallet
} from 'lucide-react';
import { useFinancialAnalytics } from '../../hooks/useFinancialAnalytics';
import { useUserProfile } from '../../hooks/useUserProfile';
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';
import { isSupabaseConfigured } from '../../lib/supabase';
import { formatETB } from '../../lib/utils';
import { cn } from '../../lib/utils';

export function Sidebar() {
  const { totalBalance } = useFinancialAnalytics();
  const { profile } = useUserProfile();
  const { user } = useAuth();
  const { setQuickAddOpen } = useUI();
  const isCloudConnected = isSupabaseConfigured();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Transactions', path: '/dashboard/transactions', icon: Receipt },
    { name: 'Budgets & Limits', path: '/dashboard/budgets', icon: PieChart },
    { name: 'Savings Goals', path: '/dashboard/savings', icon: Target },
    { name: 'Settings & Data', path: '/dashboard/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 shrink-0 bg-slate-950/80 border-r border-slate-800/80 flex flex-col justify-between p-4 min-h-screen hidden md:flex sticky top-0 h-screen overflow-y-auto">
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-emerald-950/50">
            <TrendingUp className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-black text-lg text-slate-100 tracking-tight">FinTrack</span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">ET</span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Ethiopian Birr Ledger</p>
          </div>
        </div>

        {/* Quick Balance Preview Card */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 border border-emerald-500/20 shadow-inner">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
            <span>Net Worth</span>
            <Wallet className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="mt-1.5 text-lg font-bold text-slate-100 truncate">
            {formatETB(totalBalance)}
          </div>
          <div className="mt-2 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">Currency</span>
            <span className="font-semibold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">ETB (ብር)</span>
          </div>
        </div>

        {/* Quick Add Button */}
        <button
          type="button"
          onClick={() => setQuickAddOpen(true)}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold text-xs shadow-lg shadow-emerald-950/40 transition-all active:scale-[0.98] border border-emerald-400/20 cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Quick Log Expense</span>
        </button>

        {/* Navigation Links */}
        <nav className="space-y-1">
          <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Menu
          </div>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150",
                  isActive
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-sm"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
                )
              }
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Footer / Database Status & User */}
      <div className="pt-4 border-t border-slate-800/80 space-y-3">
        {/* Backend Status Badge */}
        <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px]">
          <div className="flex items-center gap-2">
            <span className={cn("w-2 h-2 rounded-full", isCloudConnected ? "bg-emerald-400 animate-pulse" : "bg-amber-400")} />
            <span className="text-slate-300 font-medium">
              {isCloudConnected ? "Supabase Active" : "Demo Offline Mode"}
            </span>
          </div>
          {isCloudConnected ? (
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
          )}
        </div>

        {/* User Card */}
        <div className="flex items-center gap-2.5 px-2">
          <img
            src={profile?.avatar_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"}
            alt={profile?.full_name || "User"}
            className="w-8 h-8 rounded-full object-cover border border-slate-700 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-slate-200 truncate">{profile?.full_name || "FinTrack User"}</div>
            <div className="text-[10px] text-slate-400 truncate">{profile?.email || user?.email || ""}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
