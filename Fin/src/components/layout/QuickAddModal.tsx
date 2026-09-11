import { useState } from 'react';
import { Plus, ArrowUpRight, ArrowDownLeft, Sparkles, Upload } from 'lucide-react';
import { useUI } from '../../context/UIContext';
import { useTransactions } from '../../hooks/useTransactions';
import { useSavings } from '../../hooks/useSavings';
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
import type { TransactionType, PaymentMethod } from '../../types';
import { format } from 'date-fns';

export function QuickAddModal() {
  const { isQuickAddOpen, setQuickAddOpen } = useUI();
  const { addTransaction } = useTransactions();
  const { savingsGoals, transferToSavings } = useSavings();

  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [category, setCategory] = useState<string>('Food & Dining');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('telebirr');
  const [date, setDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [notes, setNotes] = useState<string>('');
  const [selectedSavingsGoalId, setSelectedSavingsGoalId] = useState<string>(savingsGoals[0]?.id || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);

  const quickAmounts = [100, 500, 1000, 3000, 5000, 10000];

  const handleQuickAmount = (val: number) => {
    const current = parseFloat(amount) || 0;
    setAmount((current + val).toString());
  };

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    if (newType === 'expense') {
      setCategory(EXPENSE_CATEGORIES[0].name);
    } else if (newType === 'income') {
      setCategory(INCOME_CATEGORIES[0].name);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) return;
    if (!description.trim() && type !== 'transfer') return;

    setIsSubmitting(true);
    try {
      if (type === 'transfer' && selectedSavingsGoalId) {
        await transferToSavings(
          selectedSavingsGoalId,
          parsedAmount,
          paymentMethod,
          notes || 'Manual quick transfer'
        );
      } else {
        await addTransaction({
          amount: parsedAmount,
          type,
          category: type === 'transfer' ? 'Savings & Investment' : category,
          payment_method: paymentMethod,
          description: description.trim() || `${type.toUpperCase()} entry`,
          notes: notes.trim() || undefined,
          date,
        }, receiptFile || undefined);
      }

      // Reset form
      setAmount('');
      setDescription('');
      setNotes('');
      setReceiptFile(null);
      setQuickAddOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Floating Action Button (FAB) on bottom right */}
      <button
        type="button"
        onClick={() => setQuickAddOpen(true)}
        className="fixed bottom-6 right-6 z-40 p-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-2xl shadow-emerald-500/40 hover:from-emerald-400 hover:to-teal-500 transition-all duration-300 hover:scale-105 active:scale-95 border border-emerald-300/30 flex items-center gap-2 group cursor-pointer"
        title="Quick Log Expense or Income"
      >
        <Plus className="w-6 h-6 transition-transform group-hover:rotate-90" />
        <span className="text-xs font-bold tracking-wide pr-1 hidden sm:inline">Log Entry</span>
      </button>

      {/* Modal Form */}
      <Modal
        isOpen={isQuickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        title="Log Transaction"
        description="Quickly record your expenses, income, or savings transfer in Ethiopian Birr (ETB)."
        maxWidth="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Selector Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={cn(
                "py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer",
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
              onClick={() => handleTypeChange('income')}
              className={cn(
                "py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer",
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
              onClick={() => handleTypeChange('transfer')}
              className={cn(
                "py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer",
                type === 'transfer'
                  ? "bg-blue-500/20 text-blue-300 border border-blue-500/30 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              )}
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              To Saving
            </button>
          </div>

          {/* Amount Field with ETB Prefix */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Amount (ETB) *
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
                placeholder="0.00"
                className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl pl-12 pr-4 py-3 text-lg font-bold text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                autoFocus
              />
            </div>

            {/* Quick Add Amount Chips */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {quickAmounts.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleQuickAmount(val)}
                  className="px-2 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-[11px] font-semibold text-slate-300 border border-slate-700 transition-colors cursor-pointer"
                >
                  +{val.toLocaleString()}
                </button>
              ))}
              {amount && (
                <button
                  type="button"
                  onClick={() => setAmount('')}
                  className="px-2 py-1 rounded-lg bg-slate-800 text-[11px] font-semibold text-rose-400 hover:bg-slate-700 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* If Transfer: Pick Savings Goal */}
          {type === 'transfer' ? (
            <Select
              label="Select Target Savings Bucket *"
              value={selectedSavingsGoalId}
              onChange={(e) => setSelectedSavingsGoalId(e.target.value)}
            >
              {savingsGoals.map((g) => (
                <option key={g.id} value={g.id} className="bg-slate-900 text-slate-100">
                  {g.title} ({g.current_amount.toLocaleString()} / {g.target_amount.toLocaleString()} ETB)
                </option>
              ))}
            </Select>
          ) : (
            <>
              {/* Description Field */}
              <Input
                label="Description / Title *"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={type === 'expense' ? "e.g. Lunch at Kaldi's, Supermarket, Ride Taxi" : "e.g. Monthly Salary, Freelance project, Dividend"}
              />

              {/* Category Dropdown */}
              <Select
                label="Category *"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {(type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map((cat) => (
                  <option key={cat.name} value={cat.name} className="bg-slate-900 text-slate-100">
                    {cat.name}
                  </option>
                ))}
              </Select>
            </>
          )}

          {/* Payment Method & Date Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Payment Method / Account *"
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
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          {/* Optional Notes */}
          <Input
            label="Notes / Memo (Optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Additional details, reference codes, etc."
          />

          {/* Receipt Attachment Upload to Supabase Storage Bucket */}
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-emerald-400" />
                Attach Receipt / Screenshot (Optional)
              </label>
              {receiptFile && (
                <button
                  type="button"
                  onClick={() => setReceiptFile(null)}
                  className="text-[10px] text-rose-400 hover:underline cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setReceiptFile(file);
              }}
              className="text-xs text-slate-400 file:mr-2.5 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700 cursor-pointer"
            />
            {receiptFile && (
              <p className="text-[11px] text-emerald-400 font-medium">
                ✓ Uploading: {receiptFile.name}
              </p>
            )}
          </div>

          {/* Submit Action */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => setQuickAddOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmitting}
            >
              <Plus className="w-4 h-4" />
              Save {type === 'expense' ? 'Expense' : type === 'income' ? 'Income' : 'Transfer'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
