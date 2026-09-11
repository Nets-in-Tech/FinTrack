import { useState, useMemo } from 'react';
import { useTransactions } from '../hooks/useTransactions';
import { useUI } from '../context/UIContext';
import { TransactionStats } from '../components/transactions/TransactionStats';
import { TransactionFilters } from '../components/transactions/TransactionFilters';
import { ChronologicalFeed } from '../components/transactions/ChronologicalFeed';
import { EditTransactionModal } from '../components/transactions/EditTransactionModal';
import { CsvImportModal } from '../components/transactions/CsvImportModal';
import { ReceiptViewerModal } from '../components/transactions/ReceiptViewerModal';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { 
  Plus, 
  Upload, 
  Download, 
  Receipt, 
  AlertTriangle, 
  Trash2 
} from 'lucide-react';
import type { Transaction } from '../types';
import { isThisMonth, subDays, parseISO, isAfter } from 'date-fns';

export function TransactionsPage() {
  const { 
    transactions, 
    editTransaction, 
    deleteTransaction, 
    importTransactions 
  } = useTransactions();

  const { 
    searchQuery, 
    setSearchQuery, 
    selectedCategoryFilter, 
    setSelectedCategoryFilter,
    selectedTypeFilter,
    setSelectedTypeFilter,
    selectedPaymentFilter,
    setSelectedPaymentFilter,
    setQuickAddOpen,
    addToast
  } = useUI();

  const [dateRangeFilter, setDateRangeFilter] = useState('ALL');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [receiptTransaction, setReceiptTransaction] = useState<Transaction | null>(null);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Filter transactions based on search, category, type, payment, and date range
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      // 1. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesDesc = tx.description.toLowerCase().includes(q);
        const matchesCat = tx.category.toLowerCase().includes(q);
        const matchesNotes = tx.notes?.toLowerCase().includes(q);
        const matchesPayment = tx.payment_method.toLowerCase().includes(q);
        const matchesAmount = tx.amount.toString().includes(q);
        if (!matchesDesc && !matchesCat && !matchesNotes && !matchesPayment && !matchesAmount) {
          return false;
        }
      }

      // 2. Type Filter
      if (selectedTypeFilter !== 'ALL' && tx.type !== selectedTypeFilter) {
        return false;
      }

      // 3. Category Filter
      if (selectedCategoryFilter !== 'ALL' && tx.category.toLowerCase() !== selectedCategoryFilter.toLowerCase()) {
        return false;
      }

      // 4. Payment Method Filter
      if (selectedPaymentFilter !== 'ALL' && tx.payment_method !== selectedPaymentFilter) {
        return false;
      }

      // 5. Date Range Filter
      if (dateRangeFilter !== 'ALL') {
        try {
          const txDate = parseISO(tx.date);
          if (dateRangeFilter === 'THIS_MONTH') {
            if (!isThisMonth(txDate)) return false;
          } else if (dateRangeFilter === 'LAST_30_DAYS') {
            const thirtyDaysAgo = subDays(new Date(), 30);
            if (!isAfter(txDate, thirtyDaysAgo)) return false;
          } else if (dateRangeFilter === 'LAST_MONTH') {
            const lastMonthStart = subDays(new Date(), 60);
            const lastMonthEnd = subDays(new Date(), 30);
            if (!isAfter(txDate, lastMonthStart) || isAfter(txDate, lastMonthEnd)) return false;
          }
        } catch {
          // If unparseable date, keep
        }
      }

      return true;
    });
  }, [
    transactions, 
    searchQuery, 
    selectedTypeFilter, 
    selectedCategoryFilter, 
    selectedPaymentFilter, 
    dateRangeFilter
  ]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedTypeFilter('ALL');
    setSelectedCategoryFilter('ALL');
    setSelectedPaymentFilter('ALL');
    setDateRangeFilter('ALL');
  };

  const handleExportCsv = () => {
    if (filteredTransactions.length === 0) {
      addToast({
        type: 'warning',
        title: 'No Data to Export',
        message: 'There are no transactions in the current filter view.',
      });
      return;
    }

    const headers = ['Date', 'Type', 'Description', 'Category', 'PaymentMethod', 'Amount (ETB)', 'Notes'];
    const rows = filteredTransactions.map((tx) => [
      tx.date,
      tx.type,
      `"${tx.description.replace(/"/g, '""')}"`,
      `"${tx.category.replace(/"/g, '""')}"`,
      tx.payment_method,
      tx.amount,
      `"${(tx.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `fintrack_ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast({
      type: 'success',
      title: 'CSV Exported',
      message: `Exported ${filteredTransactions.length} transactions to CSV.`,
    });
  };

  const handleConfirmDelete = async () => {
    if (deletingId) {
      await deleteTransaction(deletingId);
      setDeletingId(null);
    }
  };

  const handleUpdateReceipt = async (id: string, receiptUrl?: string) => {
    await editTransaction(id, { receipt_url: receiptUrl });
    // Update local modal state if active
    if (receiptTransaction && receiptTransaction.id === id) {
      setReceiptTransaction({ ...receiptTransaction, receipt_url: receiptUrl });
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* 1. Page Header & Actions Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-teal-500/15 text-teal-400 border border-teal-500/30">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">Transactions Ledger</h2>
            <p className="text-xs text-slate-400">
              Detailed history of every single Birr in your telebirr, CBE, and cash accounts.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsCsvModalOpen(true)}
            className="text-xs"
          >
            <Upload className="w-3.5 h-3.5 text-emerald-400" />
            <span>Import CSV</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            className="text-xs"
          >
            <Download className="w-3.5 h-3.5 text-teal-400" />
            <span>Export CSV</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setQuickAddOpen(true)}
            className="text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Entry</span>
          </Button>
        </div>
      </div>

      {/* 2. Filtered Summary Stats Bar */}
      <TransactionStats filteredTransactions={filteredTransactions} />

      {/* 3. Search and Multi-Filter Bar */}
      <TransactionFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategoryFilter}
        setSelectedCategory={setSelectedCategoryFilter}
        selectedType={selectedTypeFilter}
        setSelectedType={setSelectedTypeFilter}
        selectedPayment={selectedPaymentFilter}
        setSelectedPayment={setSelectedPaymentFilter}
        selectedDateRange={dateRangeFilter}
        setSelectedDateRange={setDateRangeFilter}
        onResetFilters={handleResetFilters}
      />

      {/* 4. Chronological Ledger Feed */}
      <ChronologicalFeed
        transactions={filteredTransactions}
        onEdit={(t) => setEditingTransaction(t)}
        onDelete={(id) => setDeletingId(id)}
        onViewReceipt={(t) => setReceiptTransaction(t)}
        onOpenQuickAdd={() => setQuickAddOpen(true)}
      />

      {/* 5. Edit Transaction Modal */}
      <EditTransactionModal
        transaction={editingTransaction}
        isOpen={Boolean(editingTransaction)}
        onClose={() => setEditingTransaction(null)}
        onSave={async (id, updates) => {
          await editTransaction(id, updates);
        }}
      />

      {/* 6. CSV Importer Modal */}
      <CsvImportModal
        isOpen={isCsvModalOpen}
        onClose={() => setIsCsvModalOpen(false)}
        onImport={async (txs) => {
          return await importTransactions(txs);
        }}
      />

      {/* 7. Receipt Viewer & Upload Modal */}
      <ReceiptViewerModal
        transaction={receiptTransaction}
        isOpen={Boolean(receiptTransaction)}
        onClose={() => setReceiptTransaction(null)}
        onUpdateReceipt={handleUpdateReceipt}
      />

      {/* 8. Delete Confirmation Dialog Modal */}
      <Modal
        isOpen={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        title="Delete Transaction"
        description="Are you sure you want to remove this transaction? This action cannot be undone."
        maxWidth="sm"
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-xs text-rose-300">
            <AlertTriangle className="w-5 h-5 shrink-0 text-rose-400" />
            <span>This transaction will be permanently erased from your records.</span>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setDeletingId(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              <Trash2 className="w-4 h-4" />
              <span>Yes, Delete</span>
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
