import { useMemo } from 'react';
import { format, isToday, isYesterday, parseISO } from 'date-fns';
import { TransactionRow } from './TransactionRow';
import { formatETB } from '../../lib/utils';
import { Calendar, SearchX, PlusCircle } from 'lucide-react';
import type { Transaction } from '../../types';

interface ChronologicalFeedProps {
  transactions: Transaction[];
  onEdit: (t: Transaction) => void;
  onDelete: (id: string) => void;
  onViewReceipt: (t: Transaction) => void;
  onOpenQuickAdd: () => void;
}

export function ChronologicalFeed({
  transactions,
  onEdit,
  onDelete,
  onViewReceipt,
  onOpenQuickAdd,
}: ChronologicalFeedProps) {
  // Group transactions by date
  const groupedTransactions = useMemo(() => {
    const groups: { dateLabel: string; rawDate: string; items: Transaction[] }[] = [];
    const dateMap = new Map<string, Transaction[]>();

    // Sort descending by date
    const sorted = [...transactions].sort((a, b) => {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

    sorted.forEach((tx) => {
      const dateKey = tx.date;
      if (!dateMap.has(dateKey)) {
        dateMap.set(dateKey, []);
      }
      dateMap.get(dateKey)!.push(tx);
    });

    dateMap.forEach((items, dateStr) => {
      let dateLabel = dateStr;
      try {
        const parsed = parseISO(dateStr);
        if (isToday(parsed)) dateLabel = 'Today';
        else if (isYesterday(parsed)) dateLabel = 'Yesterday';
        else dateLabel = format(parsed, 'EEEE, MMMM dd, yyyy');
      } catch {
        dateLabel = dateStr;
      }

      groups.push({
        dateLabel,
        rawDate: dateStr,
        items,
      });
    });

    return groups;
  }, [transactions]);

  if (transactions.length === 0) {
    return (
      <div className="glass-panel rounded-3xl p-12 text-center border border-slate-800/80 space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-center text-slate-400 mx-auto">
          <SearchX className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-200">No Transactions Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            No transactions matched your current search and filter settings, or none have been recorded yet.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenQuickAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold shadow-lg shadow-emerald-950/40 hover:from-emerald-600 hover:to-teal-700 transition-all cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Log New Transaction</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {groupedTransactions.map((group) => {
        const dayInflow = group.items
          .filter((t) => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0);

        const dayOutflow = group.items
          .filter((t) => t.type === 'expense' || t.type === 'transfer')
          .reduce((sum, t) => sum + t.amount, 0);

        const dayNet = dayInflow - dayOutflow;

        return (
          <div key={group.rawDate} className="space-y-2.5">
            {/* Group Header */}
            <div className="flex items-center justify-between px-2 text-xs font-semibold text-slate-400">
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-slate-200 font-bold">{group.dateLabel}</span>
                <span className="text-[11px] text-slate-400 font-normal">
                  ({group.items.length} {group.items.length === 1 ? 'transaction' : 'transactions'})
                </span>
              </div>

              {/* Day Net Preview */}
              <div className="text-[11px] font-mono">
                <span className="text-slate-400 mr-1.5">Day Net:</span>
                <span className={dayNet >= 0 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                  {dayNet >= 0 ? '+' : ''}{formatETB(dayNet, false)}
                </span>
              </div>
            </div>

            {/* Transaction Items */}
            <div className="space-y-2">
              {group.items.map((tx) => (
                <TransactionRow
                  key={tx.id}
                  transaction={tx}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onViewReceipt={onViewReceipt}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
