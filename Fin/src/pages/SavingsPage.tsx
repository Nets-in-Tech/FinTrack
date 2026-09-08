import { useState } from 'react';
import { useFinanceStore } from '../store/useFinanceStore';
import { SavingsSummaryStats } from '../components/savings/SavingsSummaryStats';
import { SavingsGoalCard } from '../components/savings/SavingsGoalCard';
import { TransferToSavingModal } from '../components/savings/TransferToSavingModal';
import { CreateSavingsGoalModal } from '../components/savings/CreateSavingsGoalModal';
import { SavingsTransfersList } from '../components/savings/SavingsTransfersList';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Target, Plus, Sparkles, ArrowRight, AlertTriangle, Trash2, Trophy } from 'lucide-react';
import type { SavingsGoal, PaymentMethod } from '../types';

export function SavingsPage() {
  const { 
    savingsGoals, 
    savingsTransfers, 
    addSavingsGoal, 
    updateSavingsGoal, 
    deleteSavingsGoal, 
    transferToSavings 
  } = useFinanceStore();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [transferTargetGoal, setTransferTargetGoal] = useState<SavingsGoal | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const activeGoals = savingsGoals.filter((g) => !g.is_completed && g.current_amount < g.target_amount);
  const achievedGoals = savingsGoals.filter((g) => g.is_completed || g.current_amount >= g.target_amount);

  const handleSaveGoal = async (data: Omit<SavingsGoal, 'id' | 'created_at' | 'current_amount' | 'is_completed'>) => {
    if (editingGoal) {
      await updateSavingsGoal(editingGoal.id, data);
      setEditingGoal(null);
    } else {
      await addSavingsGoal(data);
    }
  };

  const handleOpenTransfer = (goal?: SavingsGoal) => {
    setTransferTargetGoal(goal || savingsGoals[0] || null);
    setIsTransferModalOpen(true);
  };

  const handleConfirmTransfer = async (goalId: string, amount: number, paymentMethod: PaymentMethod, note?: string) => {
    await transferToSavings(goalId, amount, paymentMethod, note);
  };

  const handleConfirmDelete = async () => {
    if (deletingId) {
      await deleteSavingsGoal(deletingId);
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* 1. Page Header & Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-blue-500/15 text-blue-400 border border-blue-500/30">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">Savings Targets & Goals</h2>
            <p className="text-xs text-slate-400">
              A motivational space to fund and track future milestones in Ethiopian Birr.
            </p>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="emerald"
            size="sm"
            onClick={() => handleOpenTransfer()}
            disabled={savingsGoals.length === 0}
            className="text-xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Transfer to Saving</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setEditingGoal(null);
              setIsCreateModalOpen(true);
            }}
            className="text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>New Savings Goal</span>
          </Button>
        </div>
      </div>

      {/* 2. Top Summary Metrics Bar */}
      <SavingsSummaryStats savingsGoals={savingsGoals} />

      {/* 3. Active Goals Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-400" />
            Active Goals ({activeGoals.length})
          </h3>
          <span className="text-[11px] text-slate-400">Progress Towards Targets</span>
        </div>

        {activeGoals.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center border border-slate-800 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-800/60 flex items-center justify-center text-slate-400 mx-auto">
              <Target className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h4 className="text-base font-bold text-slate-200">No Active Goals in Progress</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Start saving for a laptop, emergency fund, vehicle, or dream vacation.
              </p>
            </div>
            <Button
              variant="primary"
              onClick={() => {
                setEditingGoal(null);
                setIsCreateModalOpen(true);
              }}
            >
              <Plus className="w-4 h-4" />
              <span>Create First Savings Goal</span>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {activeGoals.map((goal) => (
              <SavingsGoalCard
                key={goal.id}
                goal={goal}
                onTransfer={(g) => handleOpenTransfer(g)}
                onEdit={(g) => {
                  setEditingGoal(g);
                  setIsCreateModalOpen(true);
                }}
                onDelete={(id) => setDeletingId(id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* 4. Achieved Goals Archive (if any) */}
      {achievedGoals.length > 0 && (
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              Achieved & Fully Funded Goals ({achievedGoals.length})
            </h3>
            <span className="text-[11px] text-slate-400">100% Target Met 🎉</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {achievedGoals.map((goal) => (
              <SavingsGoalCard
                key={goal.id}
                goal={goal}
                onTransfer={(g) => handleOpenTransfer(g)}
                onEdit={(g) => {
                  setEditingGoal(g);
                  setIsCreateModalOpen(true);
                }}
                onDelete={(id) => setDeletingId(id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* 5. Recent Savings Transfers List */}
      <SavingsTransfersList transfers={savingsTransfers} goals={savingsGoals} />

      {/* 6. Transfer to Saving Modal */}
      <TransferToSavingModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        savingsGoals={savingsGoals}
        selectedGoal={transferTargetGoal}
        onTransfer={handleConfirmTransfer}
      />

      {/* 7. Create / Edit Savings Goal Modal */}
      <CreateSavingsGoalModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setEditingGoal(null);
        }}
        onSave={handleSaveGoal}
        editingGoal={editingGoal}
      />

      {/* 8. Delete Goal Confirmation Dialog */}
      <Modal
        isOpen={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        title="Delete Savings Target"
        description="Are you sure you want to remove this savings goal?"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-xs text-rose-300">
            <AlertTriangle className="w-5 h-5 shrink-0 text-rose-400" />
            <span>This will delete the goal and its progress tracking.</span>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setDeletingId(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              <Trash2 className="w-4 h-4" />
              <span>Delete Goal</span>
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
