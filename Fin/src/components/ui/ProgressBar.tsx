import { cn } from '../../lib/utils';

interface ProgressBarProps {
  percentage: number;
  showLabel?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  forceColor?: string;
}

export function ProgressBar({
  percentage,
  showLabel = false,
  className,
  size = 'md',
  forceColor,
}: ProgressBarProps) {
  const clamped = Math.max(0, percentage);
  const displayPercentage = Math.round(percentage);

  // Dynamic status color
  const getColorClass = () => {
    if (forceColor) return forceColor;
    if (clamped >= 100) return 'bg-gradient-to-r from-rose-500 to-red-600 shadow-sm shadow-rose-500/50';
    if (clamped >= 80) return 'bg-gradient-to-r from-amber-400 to-yellow-500 shadow-sm shadow-amber-500/50';
    return 'bg-gradient-to-r from-emerald-400 to-teal-500 shadow-sm shadow-emerald-500/50';
  };

  const heights = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-3.5',
  };

  return (
    <div className={cn("w-full space-y-1", className)}>
      <div className={cn("w-full bg-slate-800/80 rounded-full overflow-hidden p-0.5 border border-slate-700/50", heights[size])}>
        <div
          className={cn("h-full rounded-full transition-all duration-500 ease-out", getColorClass())}
          style={{ width: `${Math.min(clamped, 100)}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between text-[11px] font-medium text-slate-400">
          <span>{displayPercentage}% spent</span>
          <span>{clamped >= 100 ? 'Over limit' : `${100 - displayPercentage}% left`}</span>
        </div>
      )}
    </div>
  );
}
