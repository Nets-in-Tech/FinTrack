import { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { Plus, Save, Target } from 'lucide-react';
import type { SavingsGoal } from '../../types';

interface CreateSavingsGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<SavingsGoal, 'id' | 'created_at' | 'current_amount' | 'is_completed'>) => Promise<void>;
  editingGoal?: SavingsGoal | null;
}

const AVAILABLE_ICONS = [
  { id: 'Target', label: 'General Target' },
  { id: 'Laptop', label: 'Laptop / Tech' },
  { id: 'Shield', label: 'Emergency Fund' },
  { id: 'Palmtree', label: 'Vacation & Travel' },
  { id: 'Home', label: 'House / Real Estate' },
  { id: 'Car', label: 'Vehicle / Car' },
  { id: 'Smartphone', label: 'Phone / Device' },
  { id: 'Plane', label: 'Flight / Tour' },
  { id: 'GraduationCap', label: 'Education / Degree' },
  { id: 'Heart', label: 'Wedding / Family' },
  { id: 'Trophy', label: 'Major Milestone' },
];

const ACCENT_COLORS = [
  { name: 'Emerald', hex: '#10b981' },
  { name: 'Blue', hex: '#3b82f6' },
  { name: 'Purple', hex: '#8b5cf6' },
  { name: 'Amber', hex: '#f59e0b' },
  { name: 'Rose', hex: '#f43f5e' },
  { name: 'Teal', hex: '#14b8a6' },
];

export function CreateSavingsGoalModal({
  isOpen,
  onClose,
  onSave,
  editingGoal,
}: CreateSavingsGoalModalProps) {
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('50000');
  const [targetDate, setTargetDate] = useState('');
  const [category, setCategory] = useState('General');
  const [icon, setIcon] = useState('Target');
  const [color, setColor] = useState('#10b981');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingGoal) {
      setTitle(editingGoal.title);
      setTargetAmount(editingGoal.target_amount.toString());
      setTargetDate(editingGoal.target_date || '');
      setCategory(editingGoal.category || 'General');
      setIcon(editingGoal.icon || 'Target');
      setColor(editingGoal.color || '#10b981');
    } else {
      setTitle('');
      setTargetAmount('50000');
      setTargetDate('');
      setCategory('General');
      setIcon('Target');
      setColor('#10b981');
    }
  }, [editingGoal, isOpen]);

  const quickTargets = [20000, 50000, 100000, 200000, 500000];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(targetAmount);
    if (!parsedAmount || parsedAmount <= 0 || !title.trim()) return;

    setIsSubmitting(true);
    try {
      await onSave({
        title: title.trim(),
        target_amount: parsedAmount,
        target_date: targetDate || undefined,
        category,
        icon,
        color,
      });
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
      title={editingGoal ? 'Edit Savings Target' : 'Create Savings Goal'}
      description="Set a target amount and date for your future savings milestone."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <Input
          label="Goal Title *"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Buy MacBook Pro, Emergency Reserve, House Downpayment"
          autoFocus
        />

        {/* Target Amount */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Target Amount (ETB) *
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-400 pointer-events-none">
              ETB
            </span>
            <input
              type="number"
              step="any"
              required
              min="100"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              placeholder="50000"
              className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl pl-12 pr-4 py-3 text-lg font-bold text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="flex flex-wrap gap-1.5 mt-2">
            {quickTargets.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setTargetAmount(val.toString())}
                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-300 border border-slate-700 transition-colors"
              >
                {val.toLocaleString()} ETB
              </button>
            ))}
          </div>
        </div>

        {/* Target Date & Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Target Completion Date"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
          />

          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="Electronics" className="bg-slate-900 text-slate-100">Electronics & Tech</option>
            <option value="Emergency" className="bg-slate-900 text-slate-100">Emergency & Reserve</option>
            <option value="Vacation" className="bg-slate-900 text-slate-100">Vacation & Travel</option>
            <option value="Real Estate" className="bg-slate-900 text-slate-100">Housing & Land</option>
            <option value="Vehicle" className="bg-slate-900 text-slate-100">Vehicle / Car</option>
            <option value="Education" className="bg-slate-900 text-slate-100">Education</option>
            <option value="General" className="bg-slate-900 text-slate-100">General Goal</option>
          </Select>
        </div>

        {/* Icon & Color Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Icon Theme"
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
          >
            {AVAILABLE_ICONS.map((ic) => (
              <option key={ic.id} value={ic.id} className="bg-slate-900 text-slate-100">
                {ic.label}
              </option>
            ))}
          </Select>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Accent Color
            </label>
            <div className="flex items-center gap-2 pt-1">
              {ACCENT_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setColor(c.hex)}
                  className={`w-7 h-7 rounded-xl transition-all ${color === c.hex ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-slate-900' : 'opacity-70 hover:opacity-100'}`}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-800">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {editingGoal ? (
              <>
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Create Goal</span>
              </>
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
