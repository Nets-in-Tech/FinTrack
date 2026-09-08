import { formatETB, PAYMENT_METHODS } from '../../lib/utils';
import { History, Sparkles } from 'lucide-react';
import type { SavingsTransfer, SavingsGoal } from '../../types';

interface SavingsTransfersListProps {
  transfers: SavingsTransfer[];
  goals: SavingsGoal[];
}

export function SavingsTransfersList({ transfers, goals }: SavingsTransfersListProps) {
  if (transfers.length === 0) return null;

  return (
    <div className="glass-panel rounded-3xl p-6 border border-slate-800/80 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-teal-500/15 text-teal-400 border border-teal-500/30">
            <History className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-100">Recent Savings Transfers</h4>
            <p className="text-[11px] text-slate-400">History of funds moved into savings buckets</p>
          </div>
        </div>
        <span className="text-xs text-slate-400">{transfers.length} transfer(s)</span>
      </div>

      <div className="space-y-2.5">
        {transfers.slice(0, 5).map((t) => {
          const goal = goals.find((g) => g.id === t.goal_id);
          const methodMeta = PAYMENT_METHODS.find((p) => p.id === t.source_payment_method);

          return (
            <div
              key={t.id}
              className="flex items-center justify-between p-3 rounded-2xl bg-slate-900/60 border border-slate-800/60 text-xs"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-slate-200">
                    To: <span className="text-emerald-300 font-bold">{goal?.title || 'Savings Goal'}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {t.transfer_date} • via {methodMeta?.label || t.source_payment_method}
                  </div>
                </div>
              </div>

              <div className="text-right font-mono font-bold text-sm text-emerald-400">
                +{formatETB(t.amount)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
