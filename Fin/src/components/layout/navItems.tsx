import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Receipt, 
  PieChart, 
  Target, 
  Settings
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface NavMenuProps {
  onItemClick?: () => void;
  // Sizing variants to handle desktop vs mobile differences
  size: 'sm' | 'md';
}

export function NavMenu({ onItemClick, size = 'sm' } : Readonly<NavMenuProps>) {
    const isMobile = size === 'md';
    
    const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Transactions', path: '/dashboard/transactions', icon: Receipt },
    { name: 'Budgets & Limits', path: '/dashboard/budgets', icon: PieChart },
    { name: 'Savings Goals', path: '/dashboard/savings', icon: Target },
    { name: 'Settings & Data', path: '/dashboard/settings', icon: Settings },
  ];


    return (
        <>
        {/* Navigation Links */}
            <nav className={isMobile ? 'space-y-2' : 'space-y-1'}>
            {navItems.map((item) => (
                <NavLink
                key={item.path}
                to={item.path}
                end
                onClick={onItemClick}
                className={({ isActive }) =>
                    cn(
                    "flex items-center gap-3 rounded-xl font-semibold transition-all",
                    // Sizing adjustments (desktop vs mobile)
                    isMobile ? "px-4 py-3 text-sm" : "px-3 py-2.5 text-xs",
                    isActive
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-sm"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
                    )
                }
                >
                <item.icon className={cn("shrink-0", isMobile ? "w-5 h-5" : "w-4 h-4")}/>
                <span>{item.name}</span>
                </NavLink>
            ))}
            </nav>
        </>
    )
}