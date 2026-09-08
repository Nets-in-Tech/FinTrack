import { formatETB } from '../../lib/utils';
import { ArrowUpRight, ArrowDownLeft, Receipt, Wallet } from 'lucide-react';
import type { Transaction } from '../../types';

interface TransactionStatsProps {
  filteredTransactions: Transaction[];
}

export function TransactionStats({ filteredTransactions }: TransactionStatsProps) {
  const totalInflow = filteredTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalOutflow = filteredTransactions
    .filter((t) => t.type === 'expense' || t.type === 'transfer')
    .reduce((sum, t) => sum + t.amount, 0);

  const netFlow = totalInflow - totalOutflow;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {/* Total Filtered Count */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-1">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Entries Found</span>
          <Receipt className="w-4 h-4 text-slate-400" />
        </div>
        <div className="text-xl sm:text-2xl font-bold font-mono text-slate-100">
          {filteredTransactions.length}
        </div>
        <div className="text-[10px] text-slate-400 truncate">
          Matching current filters
        </div>
      </div>

      {/* Filtered Inflow */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-emerald-500/20 space-y-1">
        <div className="flex items-center justify-between text-xs text-emerald-400">
          <span>Filtered Inflow</span>
          <ArrowUpRight className="w-4 h-4 text-emerald-400" />
        </div>
        <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-300 truncate">
          +{formatETB(totalInflow, false)}
        </div>
        <div className="text-[10px] text-slate-400 truncate">
          Total earnings in view
        </div>
      </div>

      {/* Filtered Outflow */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-rose-500/20 space-y-1">
        <div className="flex items-center justify-between text-xs text-rose-400">
          <span>Filtered Outflow</span>
          <ArrowDownLeft className="w-4 h-4 text-rose-400" />
        </div>
        <div className="text-xl sm:text-2xl font-bold font-mono text-rose-300 truncate">
          -{formatETB(totalOutflow, false)}
        </div>
        <div className="text-[10px] text-slate-400 truncate">
          Total spend in view
        </div>
      </div>

      {/* Filtered Net Difference */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-1">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Net Difference</span>
          <Wallet className="w-4 h-4 text-teal-400" />
        </div>
        <div className={`text-xl sm:text-2xl font-bold font-mono truncate ${netFlow >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
          {netFlow >= 0 ? '+' : ''}{formatETB(netFlow, false)}
        </div>
        <div className="text-[10px] text-slate-400 truncate">
          Inflow minus outflow
        </div>
      </div>
    </div>
  );
}
