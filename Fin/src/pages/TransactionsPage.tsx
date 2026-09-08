import { Receipt, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useFinanceStore } from '../store/useFinanceStore';
import { RecentTransactions } from '../components/dashboard/RecentTransactions';

export function TransactionsPage() {
  const { setQuickAddOpen } = useFinanceStore();

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900/80 border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-teal-500/15 text-teal-400 border border-teal-500/30">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">Transactions & Ledger</h2>
            <p className="text-xs text-slate-400">Chronological Birr activity & CSV/Receipt importer (Feature 2)</p>
          </div>
        </div>
        <Button variant="primary" onClick={() => setQuickAddOpen(true)}>
          <Sparkles className="w-4 h-4" />
          <span>Add Transaction</span>
        </Button>
      </div>

      <RecentTransactions />
    </div>
  );
}
