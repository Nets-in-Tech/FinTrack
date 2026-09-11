import { useState } from 'react';
import { useBudgets } from '../hooks/useBudgets';
import { useFinancialAnalytics } from '../hooks/useFinancialAnalytics';
import { useUI } from '../context/UIContext';
import { BudgetSummaryStats } from '../components/budgets/BudgetSummaryStats';
import { OverspentAlertsSection } from '../components/budgets/OverspentAlertsSection';
import { BudgetCard } from '../components/budgets/BudgetCard';
import { CreateBudgetModal } from '../components/budgets/CreateBudgetModal';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { PieChart, Plus, AlertTriangle, Trash2 } from 'lucide-react';
import type { Budget } from '../types';

export function BudgetsPage() {
  const { 
    budgets, 
    addBudget, 
    updateBudget, 
    deleteBudget 
  } = useBudgets();

  const { 
    getCategorySpending, 
    getOverspentBudgets 
  } = useFinancialAnalytics();

  const { 
    setQuickAddOpen, 
    setSelectedCategoryFilter 
  } = useUI();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const overspentList = getOverspentBudgets();
  const existingCategories = budgets.map((b) => b.category);

  const handleSaveBudget = async (data: Omit<Budget, 'id' | 'created_at'>) => {
    if (editingBudget) {
      await updateBudget(editingBudget.id, data);
      setEditingBudget(null);
    } else {
      await addBudget(data);
    }
  };

  const handleConfirmDelete = async () => {
    if (deletingId) {
      await deleteBudget(deletingId);
      setDeletingId(null);
    }
  };

  const handleQuickAddForCategory = (catName: string) => {
    setSelectedCategoryFilter(catName);
    setQuickAddOpen(true);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* 1. Page Header & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <PieChart className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">Budgets & Limits</h2>
            <p className="text-xs text-slate-400">
              Set spending limits in ETB so you never run out of Birr before the month ends.
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          onClick={() => {
            setEditingBudget(null);
            setIsCreateModalOpen(true);
          }}
          className="shadow-md text-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Create Budget</span>
        </Button>
      </div>

      {/* 2. Overspent Alerts Section (Dedicated Highlight Area at Top) */}
      <OverspentAlertsSection overspentBudgets={overspentList} />

      {/* 3. Budget Summary Stats Bar */}
      <BudgetSummaryStats budgets={budgets} getCategorySpending={getCategorySpending} />

      {/* 4. Active Category Budget Cards List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Active Category Budgets ({budgets.length})
          </h3>
          <span className="text-[11px] text-slate-400">Dynamic Color-Shifting Progress</span>
        </div>

        {budgets.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center border border-slate-800 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-800/60 flex items-center justify-center text-slate-400 mx-auto">
              <PieChart className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h4 className="text-base font-bold text-slate-200">No Active Budgets</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Take control of your spending by setting monthly caps on food, rent, transport, or leisure.
              </p>
            </div>
            <Button variant="primary" onClick={() => setIsCreateModalOpen(true)}>
              <Plus className="w-4 h-4" />
              <span>Create Your First Budget</span>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {budgets.map((b) => (
              <BudgetCard
                key={b.id}
                budget={b}
                spent={getCategorySpending(b.category)}
                onEdit={(budget) => {
                  setEditingBudget(budget);
                  setIsCreateModalOpen(true);
                }}
                onDelete={(id) => setDeletingId(id)}
                onQuickAdd={handleQuickAddForCategory}
              />
            ))}
          </div>
        )}
      </div>

      {/* 5. Create / Edit Budget Modal */}
      <CreateBudgetModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setEditingBudget(null);
        }}
        onSave={handleSaveBudget}
        editingBudget={editingBudget}
        existingCategories={existingCategories}
      />

      {/* 6. Delete Budget Confirmation Dialog */}
      <Modal
        isOpen={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        title="Delete Budget Limit"
        description="Are you sure you want to remove this category spending limit?"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-xs text-rose-300">
            <AlertTriangle className="w-5 h-5 shrink-0 text-rose-400" />
            <span>Removing this limit will stop tracking overspent alerts for this category.</span>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setDeletingId(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              <Trash2 className="w-4 h-4" />
              <span>Delete Budget</span>
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
