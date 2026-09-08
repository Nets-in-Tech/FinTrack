import { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { EXPENSE_CATEGORIES } from '../../lib/utils';
import { Plus, Save, AlertTriangle } from 'lucide-react';
import type { Budget } from '../../types';

interface CreateBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<Budget, 'id' | 'created_at'>) => Promise<void>;
  editingBudget?: Budget | null;
  existingCategories: string[];
}

export function CreateBudgetModal({
  isOpen,
  onClose,
  onSave,
  editingBudget,
  existingCategories,
}: CreateBudgetModalProps) {
  const [category, setCategory] = useState<string>('Food & Dining');
  const [limitAmount, setLimitAmount] = useState<string>('5000');
  const [period, setPeriod] = useState<'monthly' | 'weekly' | 'yearly'>('monthly');
  const [alertThreshold, setAlertThreshold] = useState<number>(80);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (editingBudget) {
      setCategory(editingBudget.category);
      setLimitAmount(editingBudget.limit_amount.toString());
      setPeriod(editingBudget.period);
      setAlertThreshold(editingBudget.alert_threshold || 80);
      setError('');
    } else {
      // Find first unbudgeted category if available
      const available = EXPENSE_CATEGORIES.find((c) => !existingCategories.includes(c.name));
      setCategory(available ? available.name : 'Food & Dining');
      setLimitAmount('5000');
      setPeriod('monthly');
      setAlertThreshold(80);
      setError('');
    }
  }, [editingBudget, isOpen, existingCategories]);

  const quickLimits = [2000, 3000, 5000, 10000, 15000, 25000];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(limitAmount);
    if (!amount || amount <= 0) {
      setError('Please enter a valid limit amount greater than 0.');
      return;
    }

    // Check duplicate category if creating
    if (!editingBudget && existingCategories.includes(category)) {
      setError(`A budget for "${category}" already exists. You can edit the existing one.`);
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        category,
        limit_amount: amount,
        period,
        alert_threshold: alertThreshold,
      });
      onClose();
    } catch (err) {
      console.error(err);
      setError('Failed to save budget.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingBudget ? `Edit ${editingBudget.category} Budget` : 'Create Category Budget'}
      description="Set a spending boundary in ETB to prevent overspending before month end."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Category Selector */}
        {!editingBudget ? (
          <Select
            label="Category *"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setError('');
            }}
          >
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat.name} value={cat.name} className="bg-slate-900 text-slate-100">
                {cat.name} {existingCategories.includes(cat.name) ? '(Already active)' : ''}
              </option>
            ))}
          </Select>
        ) : (
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
            <span className="text-slate-400">Editing category: </span>
            <span className="font-bold text-slate-100">{editingBudget.category}</span>
          </div>
        )}

        {/* Limit Amount in ETB */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Spending Limit Amount (ETB) *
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
              value={limitAmount}
              onChange={(e) => {
                setLimitAmount(e.target.value);
                setError('');
              }}
              placeholder="5000"
              className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl pl-12 pr-4 py-3 text-lg font-bold text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              autoFocus
            />
          </div>

          {/* Quick preset chips */}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {quickLimits.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setLimitAmount(val.toString())}
                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-300 border border-slate-700 transition-colors"
              >
                {val.toLocaleString()} ETB
              </button>
            ))}
          </div>
        </div>

        {/* Period & Alert Threshold Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Budget Period"
            value={period}
            onChange={(e) => setPeriod(e.target.value as 'monthly' | 'weekly' | 'yearly')}
          >
            <option value="monthly" className="bg-slate-900 text-slate-100">Monthly (Default)</option>
            <option value="weekly" className="bg-slate-900 text-slate-100">Weekly</option>
            <option value="yearly" className="bg-slate-900 text-slate-100">Yearly</option>
          </Select>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-1">
              <span>Warning Threshold</span>
              <span className="font-mono text-amber-400 font-bold">{alertThreshold}%</span>
            </div>
            <input
              type="range"
              min="50"
              max="95"
              step="5"
              value={alertThreshold}
              onChange={(e) => setAlertThreshold(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>50%</span>
              <span>80% (Recommended)</span>
              <span>95%</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-800">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {editingBudget ? (
              <>
                <Save className="w-4 h-4" />
                <span>Save Budget Changes</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Create Budget</span>
              </>
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
