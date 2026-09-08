import { useState, useRef } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { 
  FileSpreadsheet, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  Download, 
  ArrowRight 
} from 'lucide-react';
import { formatETB } from '../../lib/utils';
import type { Transaction, TransactionType, PaymentMethod } from '../../types';

interface CsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (txs: Omit<Transaction, 'id' | 'created_at'>[]) => Promise<number>;
}

export function CsvImportModal({ isOpen, onClose, onImport }: CsvImportModalProps) {
  const [parsedRows, setParsedRows] = useState<Omit<Transaction, 'id' | 'created_at'>[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const downloadSampleCsv = () => {
    const csvContent = 
`Date,Description,Amount,Type,Category,PaymentMethod,Notes
2026-09-01,CBE Monthly Salary,45000,income,Salary & Employment,CBE,Direct corporate deposit
2026-09-02,House Rent Payment,15000,expense,Housing & Rent,telebirr,Apartment rent in Bole
2026-09-03,Supermarket Groceries,3200,expense,Food & Dining,Cash,Fresh teff & food supplies
2026-09-04,Ride Taxi Commute,450,expense,Transportation,telebirr,Office commute
2026-09-05,Ethio Telecom Fiber,1200,expense,Utilities & Internet,telebirr,Monthly internet bill`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'fintrack_sample_import.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setErrorMessage('');

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) {
          setErrorMessage('File is empty.');
          return;
        }

        const lines = text.split(/\r?\n/).filter((line) => line.trim() !== '');
        if (lines.length < 2) {
          setErrorMessage('CSV file must have a header row and at least 1 transaction row.');
          return;
        }

        // Header mapping
        const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
        
        const dateIdx = headers.findIndex((h) => h.includes('date'));
        const descIdx = headers.findIndex((h) => h.includes('desc') || h.includes('title') || h.includes('merchant') || h.includes('name'));
        const amountIdx = headers.findIndex((h) => h.includes('amount') || h.includes('price') || h.includes('birr') || h.includes('etb'));
        const typeIdx = headers.findIndex((h) => h.includes('type'));
        const categoryIdx = headers.findIndex((h) => h.includes('cat'));
        const paymentIdx = headers.findIndex((h) => h.includes('pay') || h.includes('method') || h.includes('account'));
        const notesIdx = headers.findIndex((h) => h.includes('note') || h.includes('memo'));

        const rows: Omit<Transaction, 'id' | 'created_at'>[] = [];

        for (let i = 1; i < lines.length; i++) {
          const rawCols = lines[i].split(',').map((c) => c.trim().replace(/^["']|["']$/g, ''));
          if (rawCols.length < 2) continue;

          const rawAmount = amountIdx !== -1 ? parseFloat(rawCols[amountIdx]) : 0;
          const absAmount = Math.abs(rawAmount) || 0;
          if (absAmount <= 0) continue;

          let type: TransactionType = 'expense';
          if (typeIdx !== -1) {
            const rawType = rawCols[typeIdx]?.toLowerCase();
            if (rawType.includes('inc') || rawType.includes('credit')) type = 'income';
            else if (rawType.includes('trans')) type = 'transfer';
          } else if (rawAmount > 0 && headers[amountIdx]?.includes('credit')) {
            type = 'income';
          }

          const description = (descIdx !== -1 ? rawCols[descIdx] : '') || 'Imported Transaction';
          const date = (dateIdx !== -1 ? rawCols[dateIdx] : '') || new Date().toISOString().split('T')[0];
          const category = (categoryIdx !== -1 ? rawCols[categoryIdx] : '') || (type === 'income' ? 'Salary & Employment' : 'Other Expense');
          const payment_method = ((paymentIdx !== -1 ? rawCols[paymentIdx] : '') || 'telebirr') as PaymentMethod;
          const notes = notesIdx !== -1 ? rawCols[notesIdx] : 'Imported via CSV file';

          rows.push({
            amount: absAmount,
            type,
            description,
            date,
            category,
            payment_method,
            notes,
          });
        }

        if (rows.length === 0) {
          setErrorMessage('Could not find valid transaction records in this CSV.');
        } else {
          setParsedRows(rows);
        }
      } catch (err) {
        console.error('CSV Parsing error:', err);
        setErrorMessage('Failed to parse CSV file. Please verify columns and encoding.');
      }
    };

    reader.readAsText(file);
  };

  const handleConfirmImport = async () => {
    if (parsedRows.length === 0) return;
    setIsImporting(true);
    try {
      await onImport(parsedRows);
      setParsedRows([]);
      setFileName('');
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Import Transactions from CSV"
      description="Upload your bank statements or custom ledger spreadsheets in CSV format."
      maxWidth="lg"
    >
      <div className="space-y-4">
        {/* Helper Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <FileSpreadsheet className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Need a reference template format?</span>
          </div>
          <button
            type="button"
            onClick={downloadSampleCsv}
            className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 font-semibold transition-colors shrink-0 w-fit"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Sample CSV</span>
          </button>
        </div>

        {/* Upload Dropzone */}
        {parsedRows.length === 0 ? (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-700 hover:border-emerald-500/60 rounded-3xl p-8 text-center bg-slate-950/40 hover:bg-slate-900/40 transition-all cursor-pointer space-y-3"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
              <Upload className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-200">
                Click to browse or drop your CSV file here
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Supports CBE, telebirr, Awash, or standard finance CSV exports
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs">
              <div className="flex items-center gap-2 font-bold text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Ready to import {parsedRows.length} transactions from "{fileName}"</span>
              </div>
              <button
                onClick={() => {
                  setParsedRows([]);
                  setFileName('');
                }}
                className="text-[11px] text-slate-400 hover:text-rose-400 underline"
              >
                Choose another file
              </button>
            </div>

            {/* Preview Table */}
            <div className="max-h-60 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-950/80 text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase bg-slate-900/90 sticky top-0">
                    <th className="p-2.5">Date</th>
                    <th className="p-2.5">Description</th>
                    <th className="p-2.5">Category</th>
                    <th className="p-2.5">Method</th>
                    <th className="p-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {parsedRows.slice(0, 10).map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/40">
                      <td className="p-2.5 font-mono text-slate-300">{row.date}</td>
                      <td className="p-2.5 font-semibold text-slate-100 truncate max-w-[140px]">{row.description}</td>
                      <td className="p-2.5 text-slate-300">{row.category}</td>
                      <td className="p-2.5 text-slate-400">{row.payment_method}</td>
                      <td className={`p-2.5 text-right font-mono font-bold ${row.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {row.type === 'income' ? '+' : '-'}{formatETB(row.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {parsedRows.length > 10 && (
                <div className="p-2 text-center text-[11px] text-slate-400 bg-slate-900/60">
                  + {parsedRows.length - 10} more rows ready to import
                </div>
              )}
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-800">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          {parsedRows.length > 0 && (
            <Button
              variant="primary"
              onClick={handleConfirmImport}
              isLoading={isImporting}
            >
              <span>Confirm & Import ({parsedRows.length})</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
