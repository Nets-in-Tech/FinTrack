import { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { PAYMENT_METHODS, formatETB } from '../../lib/utils';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import type { SavingsGoal, PaymentMethod } from '../../types';

interface TransferToSavingModalProps {
  isOpen: boolean;
  onClose: () => void;
  savingsGoals: SavingsGoal[];
  selectedGoal: SavingsGoal | null;
  onTransfer: (goalId: string, amount: number, paymentMethod: PaymentMethod, note?: string) => Promise<void>;
}

export function TransferToSavingModal({
  isOpen,
  onClose,
  savingsGoals,
  selectedGoal,
  onTransfer,
}: TransferToSavingModalProps) {
  const [goalId, setGoalId] = useState<string>('');
  const [amount, setAmount] = useState<string>('1000');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('telebirr');
  const [note, setNote] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (selectedGoal) {
      setGoalId(selectedGoal.id);
    } else if (savingsGoals.length > 0 && !goalId) {
      setGoalId(savingsGoals[0].id);
    }
  }, [selectedGoal, savingsGoals, isOpen]);

  const activeGoal = savingsGoals.find((g) => g.id === goalId) || selectedGoal;
  const quickAmounts = [500, 1000, 2500, 5000, 10000];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0 || !goalId) return;

    setIsSubmitting(true);
    try {
      await onTransfer(goalId, parsedAmount, paymentMethod, note.trim() || undefined);

      // Check if this transfer completes the goal
      if (activeGoal && (activeGoal.current_amount + parsedAmount) >= activeGoal.target_amount) {
        // Fire celebration confetti!
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6'],
        });
      }

      setAmount('1000');
      setNote('');
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Transfer to Savings Bucket"
      description="Move funds from your daily balance into a dedicated future savings goal."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Goal Selector */}
        <Select
          label="Target Savings Goal *"
          value={goalId}
          onChange={(e) => setGoalId(e.target.value)}
        >
          {savingsGoals.map((g) => (
            <option key={g.id} value={g.id} className="bg-slate-900 text-slate-100">
              {g.title} ({formatETB(g.current_amount, false)} / {formatETB(g.target_amount, false)})
            </option>
          ))}
        </Select>

        {/* Goal Preview Box */}
        {activeGoal && (
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-slate-300">
              <span className="font-semibold">{activeGoal.title}</span>
              <span className="font-bold text-emerald-400 font-mono">
                {Math.min(100, Math.round((activeGoal.current_amount / activeGoal.target_amount) * 100))}%
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Saved: {formatETB(activeGoal.current_amount)}</span>
              <span>Target: {formatETB(activeGoal.target_amount)}</span>
            </div>
          </div>
        )}

        {/* Amount in ETB */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Transfer Amount (ETB) *
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-400 pointer-events-none">
              ETB
            </span>
            <input
              type="number"
              step="any"
              required
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="1000"
              className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl pl-12 pr-4 py-3 text-lg font-bold text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              autoFocus
            />
          </div>

          {/* Quick preset chips */}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {quickAmounts.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setAmount(val.toString())}
                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-300 border border-slate-700 transition-colors"
              >
                +{val.toLocaleString()} ETB
              </button>
            ))}
          </div>
        </div>

        {/* Source Payment Method */}
        <Select
          label="Source Account / Payment Method *"
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
        >
          {PAYMENT_METHODS.map((pm) => (
            <option key={pm.id} value={pm.id} className="bg-slate-900 text-slate-100">
              {pm.label}
            </option>
          ))}
        </Select>

        {/* Optional Memo Note */}
        <Input
          label="Transfer Note / Memo (Optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Monthly salary portion for laptop"
        />

        {/* Footer Actions */}
        <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-800">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            <Sparkles className="w-4 h-4" />
            <span>Confirm Transfer</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
