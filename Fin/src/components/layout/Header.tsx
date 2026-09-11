import { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { 
  Bell, 
  Plus, 
  Search, 
  Menu, 
  X, 
  AlertTriangle, 
  Database,
  LayoutDashboard,
  Receipt,
  PieChart,
  Target,
  Settings
} from 'lucide-react';
import { useUI } from '../../context/UIContext';
import { useFinancialAnalytics } from '../../hooks/useFinancialAnalytics';
import { useUserProfile } from '../../hooks/useUserProfile';
import { isSupabaseConfigured } from '../../lib/supabase';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { formatETB } from '../../lib/utils';
import { cn } from '../../lib/utils';

export function Header() {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const { 
    setQuickAddOpen, 
    searchQuery, 
    setSearchQuery 
  } = useUI();

  const { getOverspentBudgets } = useFinancialAnalytics();
  const { profile } = useUserProfile();

  const overspentList = getOverspentBudgets();
  const isCloudActive = isSupabaseConfigured();

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/dashboard':
      case '/home':
      case '/':
        return 'Financial Overview';
      case '/dashboard/transactions':
        return 'Transactions & Ledger';
      case '/dashboard/budgets':
        return 'Budgets & Spending Limits';
      case '/dashboard/savings':
        return 'Savings Targets & Goals';
      case '/dashboard/settings':
        return 'Settings & Data Hub';
      default:
        return 'FinTrack';
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Transactions', path: '/dashboard/transactions', icon: Receipt },
    { name: 'Budgets & Limits', path: '/dashboard/budgets', icon: PieChart },
    { name: 'Savings Goals', path: '/dashboard/savings', icon: Target },
    { name: 'Settings & Data', path: '/dashboard/settings', icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80 px-4 lg:px-8 py-3.5 flex items-center justify-between gap-4">
      {/* Left Title & Mobile Toggle */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden p-2 text-slate-400 hover:text-slate-100 rounded-xl hover:bg-slate-900 border border-slate-800"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <div>
          <h1 className="text-base lg:text-lg font-bold text-slate-100 tracking-tight flex items-center gap-2">
            {getPageTitle()}
            {isCloudActive ? (
              <Badge variant="success" size="sm" className="hidden sm:inline-flex">
                <Database className="w-3 h-3" /> Supabase Synced
              </Badge>
            ) : (
              <Badge variant="warning" size="sm" className="hidden sm:inline-flex">
                Demo Mode
              </Badge>
            )}
          </h1>
        </div>
      </div>

      {/* Center Search (Transactions Route helper) */}
      <div className="hidden lg:flex items-center relative max-w-xs w-full">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search transactions..."
          className="w-full bg-slate-900/90 border border-slate-800 rounded-xl py-1.5 pl-9 pr-3 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-emerald-500 transition-colors"
        />
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2.5">
        {/* Quick Add Button */}
        <Button
          size="sm"
          variant="primary"
          onClick={() => setQuickAddOpen(true)}
          className="hidden sm:inline-flex shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add Transaction</span>
        </Button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-900 border border-slate-800 relative transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {overspentList.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center animate-pulse">
                {overspentList.length}
              </span>
            )}
          </button>

          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-4 z-50 animate-modal-in">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-bold text-slate-100">Alerts & Notifications</span>
                <span className="text-[10px] text-slate-400">{overspentList.length} warning(s)</span>
              </div>

              <div className="mt-3 space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {overspentList.length > 0 ? (
                  overspentList.map(({ budget, spent, percent }) => (
                    <div
                      key={budget.id}
                      className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between font-semibold text-rose-300">
                        <span className="flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          {budget.category} Overspend
                        </span>
                        <span className="text-[11px] font-bold">{Math.round(percent)}%</span>
                      </div>
                      <p className="text-[11px] text-slate-300">
                        Spent {formatETB(spent)} of {formatETB(budget.limit_amount)} monthly limit.
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-slate-400 text-xs">
                    🎉 All budget categories are currently within healthy limits!
                  </div>
                )}
              </div>

              <div className="mt-3 pt-2 border-t border-slate-800 text-center">
                <Link
                  to="/dashboard/budgets"
                  onClick={() => setIsNotificationsOpen(false)}
                  className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold"
                >
                  Manage All Budgets →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Avatar Link */}
        <Link
          to="/dashboard/settings"
          className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-colors"
        >
          <img
            src={profile?.avatar_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"}
            alt={profile?.full_name || "User"}
            className="w-8 h-8 rounded-full object-cover border border-emerald-500/30"
          />
        </Link>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 top-14 bg-slate-950/95 backdrop-blur-2xl z-50 p-6 md:hidden flex flex-col justify-between border-t border-slate-800">
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-400 uppercase">Navigation</div>
            <nav className="space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all",
                    location.pathname === item.path
                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                      : "text-slate-300 hover:bg-slate-900"
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </Link>
              ))}
            </nav>
          </div>

          <div className="pt-4 border-t border-slate-800 space-y-3">
            <Button
              variant="primary"
              className="w-full py-3"
              onClick={() => {
                setIsMobileMenuOpen(false);
                setQuickAddOpen(true);
              }}
            >
              <Plus className="w-4 h-4" />
              <span>Log Expense or Income</span>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
