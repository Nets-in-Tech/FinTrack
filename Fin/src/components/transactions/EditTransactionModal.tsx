import { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { 
  EXPENSE_CATEGORIES, 
  INCOME_CATEGORIES, 
  PAYMENT_METHODS, 
  cn 
} from '../../lib/utils';
import type { Transaction, TransactionType, PaymentMethod } from '../../types';
import { ArrowUpRight, ArrowDownLeft, Sparkles, Save } from 'lucide-react';

interface EditTransactionModalProps {
  transaction: Transaction | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, updates: Partial<Transaction>) => Promise<void>;
}

export function EditTransactionModal({
  transaction,
  isOpen,
  onClose,
  onSave,
}: EditTransactionModalProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('telebirr');
  const [date, setDate] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (transaction) {
      setType(transaction.type);
      setAmount(transaction.amount.toString());
      setDescription(transaction.description);
      setCategory(transaction.category);
      setPaymentMethod(transaction.payment_method);
      setDate(transaction.date);
      setNotes(transaction.notes || '');
    }
  }, [transaction]);

  if (!transaction) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) return;

    setIsSaving(true);
    try {
      await onSave(transaction.id, {
        type,
        amount: parsedAmount,
        description: description.trim(),
        category,
        payment_method: paymentMethod,
        date,
        notes: notes.trim() || undefined,
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Transaction"
      description="Modify the details of this ledger entry."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type Selector */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
          <button
            type="button"
            onClick={() => setType('expense')}
            className={cn(
              "py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1",
              type === 'expense'
                ? "bg-rose-500/20 text-rose-300 border border-rose-500/30 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            )}
          >
            <ArrowDownLeft className="w-3.5 h-3.5 text-rose-400" />
            Expense
          </button>

          <button
            type="button"
            onClick={() => setType('income')}
            className={cn(
              "py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1",
              type === 'income'
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            )}
          >
            <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
            Income
          </button>

          <button
            type="button"
            onClick={() => setType('transfer')}
            className={cn(
              "py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1",
              type === 'transfer'
                ? "bg-blue-500/20 text-blue-300 border border-blue-500/30 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            )}
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            Transfer
          </button>
        </div>

        {/* Amount Field */}
        <Input
          label="Amount (ETB) *"
          type="number"
          step="any"
          required
          min="1"
          prefixElement={<span className="font-bold text-xs text-emerald-400">ETB</span>}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        {/* Description Field */}
        <Input
          label="Description / Merchant *"
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {/* Category Dropdown */}
        <Select
          label="Category *"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {(type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((cat) => (
            <option key={cat.name} value={cat.name} className="bg-slate-900 text-slate-100">
              {cat.name}
            </option>
          ))}
        </Select>

        {/* Payment Method & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Payment Method"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
          >
            {PAYMENT_METHODS.map((pm) => (
              <option key={pm.id} value={pm.id} className="bg-slate-900 text-slate-100">
                {pm.label}
              </option>
            ))}
          </Select>

          <Input
            label="Date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        {/* Notes */}
        <Input
          label="Notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Additional notes"
        />

        {/* Actions */}
        <div className="pt-3 flex items-center justify-end gap-2.5">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSaving}>
            <Save className="w-4 h-4" />
            <span>Save Changes</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
