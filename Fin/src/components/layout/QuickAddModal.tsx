import { Plus } from 'lucide-react';
import { useUI } from '../../context/UIContext';

export function QuickAddModal() {
  const { setQuickAddOpen } = useUI();

  return (
    <>
      {/* Floating Action Button (FAB) on bottom right */}
      <button
        type="button"
        onClick={() => setQuickAddOpen(true)}
        className="md:hidden fixed bottom-6 right-6 z-40 p-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-2xl shadow-emerald-500/40 hover:from-emerald-400 hover:to-teal-500 transition-all duration-300 hover:scale-105 active:scale-95 border border-emerald-300/30 flex items-center gap-2 group cursor-pointer"
        title="Quick Log Expense or Income"
      >
        <Plus className="w-6 h-6 transition-transform group-hover:rotate-90" />
        <span className="text-xs font-bold tracking-wide pr-1 hidden sm:inline">Log Entry</span>
      </button>
    </>
  );
}
