import { formatETB } from '../../lib/utils';
import { 
  Laptop, 
  Shield, 
  Palmtree, 
  Home, 
  Car, 
  Smartphone, 
  Plane, 
  Sparkles, 
  GraduationCap, 
  Heart, 
  Calendar, 
  ArrowRight, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  Trophy,
  Target
} from 'lucide-react';
import { differenceInDays, format, parseISO } from 'date-fns';
import type { SavingsGoal } from '../../types';

interface SavingsGoalCardProps {
  goal: SavingsGoal;
  onTransfer: (goal: SavingsGoal) => void;
  onEdit: (goal: SavingsGoal) => void;
  onDelete: (id: string) => void;
}

export function SavingsGoalCard({
  goal,
  onTransfer,
  onEdit,
  onDelete,
}: SavingsGoalCardProps) {
  const percent = goal.target_amount > 0 ? Math.min(100, Math.round((goal.current_amount / goal.target_amount) * 100)) : 0;
  const isCompleted = goal.is_completed || goal.current_amount >= goal.target_amount;
  const remaining = Math.max(0, goal.target_amount - goal.current_amount);

  // Calculate days remaining
  let daysRemainingText = 'No deadline';
  let formattedTargetDate = '';
  if (goal.target_date) {
    try {
      const targetDate = parseISO(goal.target_date);
      const diffDays = differenceInDays(targetDate, new Date());
      formattedTargetDate = format(targetDate, 'MMM dd, yyyy');
      if (diffDays < 0) daysRemainingText = 'Target date passed';
      else if (diffDays === 0) daysRemainingText = 'Due today!';
      else daysRemainingText = `${diffDays} days left`;
    } catch {
      daysRemainingText = goal.target_date;
    }
  }

  const getIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Laptop': return <Laptop className="w-5 h-5" />;
      case 'Shield': return <Shield className="w-5 h-5" />;
      case 'Palmtree': return <Palmtree className="w-5 h-5" />;
      case 'Home': return <Home className="w-5 h-5" />;
      case 'Car': return <Car className="w-5 h-5" />;
      case 'Smartphone': return <Smartphone className="w-5 h-5" />;
      case 'Plane': return <Plane className="w-5 h-5" />;
      case 'GraduationCap': return <GraduationCap className="w-5 h-5" />;
      case 'Heart': return <Heart className="w-5 h-5" />;
      case 'Trophy': return <Trophy className="w-5 h-5" />;
      default: return <Target className="w-5 h-5" />;
    }
  };

  // SVG Circular Ring parameters
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <div className={`glass-panel rounded-3xl p-6 border transition-all duration-300 relative overflow-hidden space-y-5 hover:border-slate-700 ${
      isCompleted 
        ? 'border-amber-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/20' 
        : 'border-slate-800/80 bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-slate-950'
    }`}>
      {/* Background Sheen for Achieved Goals */}
      {isCompleted && (
        <div className="absolute top-0 right-0 px-4 py-1 rounded-bl-2xl bg-amber-500/20 border-b border-l border-amber-500/30 text-[10px] font-bold text-amber-300 flex items-center gap-1">
          <Trophy className="w-3 h-3 text-amber-400" />
          <span>GOAL ACHIEVED</span>
        </div>
      )}

      {/* Header: Icon, Title & Action controls */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border shadow-md"
            style={{
              backgroundColor: `${goal.color || '#10b981'}20`,
              color: goal.color || '#10b981',
              borderColor: `${goal.color || '#10b981'}40`,
            }}
          >
            {getIcon(goal.icon)}
          </div>

          <div>
            <h4 className="text-base font-bold text-slate-100 tracking-tight">{goal.title}</h4>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-slate-400 capitalize">{goal.category || 'Savings'}</span>
              {isCompleted ? (
                <span className="text-[10px] font-bold text-amber-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> 100% Funded
                </span>
              ) : (
                <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                  In Progress
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Edit / Delete Buttons */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(goal)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
            title="Edit Goal"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(goal.id)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Delete Goal"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Target Amount vs Current Saved in ETB with Circular SVG indicator */}
      <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 flex items-center justify-between gap-4">
        <div>
          <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
            Current Saved
          </div>
          <div className="text-xl sm:text-2xl font-extrabold font-mono text-emerald-400 mt-0.5">
            {formatETB(goal.current_amount)}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Target: <span className="text-slate-200 font-mono font-semibold">{formatETB(goal.target_amount)}</span>
          </div>
        </div>

        {/* Circular SVG Progress Ring */}
        <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
          <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
            <circle
              cx="32"
              cy="32"
              r={radius}
              stroke="currentColor"
              strokeWidth="5"
              className="text-slate-800"
              fill="transparent"
            />
            <circle
              cx="32"
              cy="32"
              r={radius}
              stroke={goal.color || '#10b981'}
              strokeWidth="5"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-700 ease-out"
              fill="transparent"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-xs font-black font-mono text-slate-100">
            {percent}%
          </div>
        </div>
      </div>

      {/* Linear Progress Bar & Milestone Status */}
      <div className="space-y-1.5">
        <div className="w-full bg-slate-800/80 rounded-full h-2.5 overflow-hidden p-0.5 border border-slate-700/50">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${percent}%`,
              backgroundColor: goal.color || '#10b981',
            }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>{percent}% completed</span>
          <span>
            {isCompleted ? 'Target achieved 🎉' : `${formatETB(remaining)} remaining`}
          </span>
        </div>
      </div>

      {/* Target Date Countdown & Transfer Action */}
      <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <Calendar className="w-3.5 h-3.5 text-teal-400 shrink-0" />
          <span className="truncate">
            {formattedTargetDate ? `${formattedTargetDate} (${daysRemainingText})` : 'No deadline'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onTransfer(goal)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-xs shadow-lg shadow-emerald-950/40 transition-all active:scale-95 shrink-0 cursor-pointer"
        >
          <span>Transfer Funds</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
