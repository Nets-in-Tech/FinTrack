import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { formatETB } from '../../lib/utils';
import { Receipt, Upload, Trash2, CheckCircle2 } from 'lucide-react';
import type { Transaction } from '../../types';
import { uploadReceiptImage } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

interface ReceiptViewerModalProps {
  transaction: Transaction | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateReceipt: (id: string, receiptUrl?: string) => Promise<void>;
}

export function ReceiptViewerModal({
  transaction,
  isOpen,
  onClose,
  onUpdateReceipt,
}: ReceiptViewerModalProps) {
  const { user } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');

  if (!transaction) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveReceipt = async () => {
    if (!selectedFile && !previewUrl) return;
    setIsUploading(true);
    try {
      let finalUrl = previewUrl;
      if (selectedFile && user) {
        const uploadedUrl = await uploadReceiptImage(selectedFile, user.id);
        if (uploadedUrl) finalUrl = uploadedUrl;
      }
      await onUpdateReceipt(transaction.id, finalUrl);
      setSelectedFile(null);
      setPreviewUrl('');
      onClose();
    } catch (err) {
      console.error('Error saving receipt:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveReceipt = async () => {
    setIsUploading(true);
    try {
      await onUpdateReceipt(transaction.id, undefined);
      setSelectedFile(null);
      setPreviewUrl('');
      onClose();
    } catch (err) {
      console.error('Error removing receipt:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const currentReceipt = previewUrl || transaction.receipt_url;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Transaction Receipt / Invoice"
      description={`Receipt documentation for "${transaction.description}"`}
      maxWidth="md"
    >
      <div className="space-y-4">
        {/* Transaction Summary Card */}
        <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between text-xs">
          <div>
            <div className="font-bold text-slate-200">{transaction.description}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{transaction.date} • {transaction.payment_method}</div>
          </div>
          <div className={`font-mono font-bold text-sm ${transaction.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
            {transaction.type === 'income' ? '+' : '-'}{formatETB(transaction.amount)}
          </div>
        </div>

        {/* Receipt Image Display or Placeholder */}
        {currentReceipt ? (
          <div className="space-y-3">
            <div className="rounded-2xl overflow-hidden border border-slate-700 bg-slate-950/90 max-h-80 flex items-center justify-center p-2">
              <img
                src={currentReceipt}
                alt="Transaction Receipt"
                className="max-h-72 w-auto object-contain rounded-xl shadow-lg"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="cursor-pointer text-xs font-semibold text-emerald-400 hover:text-emerald-300">
                Replace Receipt
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={handleRemoveReceipt}
                className="flex items-center gap-1 text-xs font-semibold text-rose-400 hover:text-rose-300 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove Receipt</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="border-2 border-dashed border-slate-700 rounded-2xl p-8 text-center bg-slate-950/40 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
              <Receipt className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-200">No receipt attached yet</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Upload a photo or digital invoice to store in Supabase
              </p>
            </div>
            <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-emerald-400 border border-slate-700 cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5" />
              <span>Select Receipt File</span>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-800">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {previewUrl && (
            <Button
              variant="primary"
              onClick={handleSaveReceipt}
              isLoading={isUploading}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Save Attached Receipt</span>
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
