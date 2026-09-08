import React from 'react';
import { cn } from '../../lib/utils';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: {
    value: string;
    isPositive: boolean;
    label?: string;
  };
  variant?: 'emerald' | 'rose' | 'blue' | 'purple' | 'slate';
  className?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  variant = 'emerald',
  className,
}: StatCardProps) {
  const glowVariants = {
    emerald: 'stat-glow-emerald border-emerald-500/20 bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-emerald-950/20',
    rose: 'stat-glow-rose border-rose-500/20 bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-rose-950/20',
    blue: 'stat-glow-indigo border-blue-500/20 bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-blue-950/20',
    purple: 'border-purple-500/20 bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-purple-950/20',
    slate: 'border-slate-800 bg-slate-900/60',
  };

  const iconBgVariants = {
    emerald: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
    rose: 'bg-rose-500/15 text-rose-400 border border-rose-500/30',
    blue: 'bg-blue-500/15 text-blue-400 border border-blue-500/30',
    purple: 'bg-purple-500/15 text-purple-400 border border-purple-500/30',
    slate: 'bg-slate-800 text-slate-300 border border-slate-700',
  };

  return (
    <div
      className={cn(
        "glass-panel rounded-2xl p-5 border transition-all duration-300 relative overflow-hidden",
        glowVariants[variant],
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
          {title}
        </span>
        <div className={cn("p-2.5 rounded-xl shrink-0", iconBgVariants[variant])}>
          {icon}
        </div>
      </div>

      <div className="mt-3">
        <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-100">
          {value}
        </h2>
      </div>

      {(trend || subtitle) && (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          {trend ? (
            <div className="flex items-center gap-1.5 font-medium">
              <span
                className={cn(
                  "flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[11px]",
                  trend.isPositive
                    ? "text-emerald-400 bg-emerald-500/10"
                    : "text-rose-400 bg-rose-500/10"
                )}
              >
                {trend.isPositive ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {trend.value}
              </span>
              {trend.label && <span className="text-slate-400">{trend.label}</span>}
            </div>
          ) : (
            <span className="text-slate-400">{subtitle}</span>
          )}
        </div>
      )}
    </div>
  );
}
