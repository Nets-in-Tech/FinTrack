import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../lib/queryKeys';
import {
  fetchTransactions,
  addTransaction as apiAddTransaction,
  updateTransaction as apiUpdateTransaction,
  deleteTransaction as apiDeleteTransaction,
  importTransactions as apiImportTransactions,
} from '../services/financeService';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import type { Transaction } from '../types';

export function useTransactions() {
  const { user } = useAuth();
  const { addToast } = useUI();
  const queryClient = useQueryClient();
  const userId = user?.id;

  const {
    data: transactions = [],
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.transactions(userId),
    queryFn: () => (userId ? fetchTransactions(userId) : Promise.resolve([])),
    enabled: Boolean(userId),
  });

  const addMutation = useMutation({
    mutationFn: ({
      txData,
      receiptFile,
    }: {
      txData: Omit<Transaction, 'id' | 'created_at'>;
      receiptFile?: File;
    }) => {
      if (!userId) throw new Error('User not authenticated');
      return apiAddTransaction(userId, txData, receiptFile);
    },
    onSuccess: (newTx) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions(userId) });
      addToast({
        type: 'success',
        title: 'Transaction Saved',
        message: `${newTx.description} (${newTx.amount.toLocaleString()} ETB) recorded to Supabase.`,
      });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Could not save transaction.';
      addToast({
        type: 'error',
        title: 'Save Failed',
        message: msg,
      });
    },
  });

  const editMutation = useMutation({
    mutationFn: ({
      id,
      updates,
      receiptFile,
    }: {
      id: string;
      updates: Partial<Transaction>;
      receiptFile?: File;
    }) => {
      if (!userId) throw new Error('User not authenticated');
      return apiUpdateTransaction(userId, id, updates, receiptFile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions(userId) });
      addToast({
        type: 'info',
        title: 'Transaction Updated',
        message: 'Changes saved to Supabase ledger.',
      });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Could not update transaction.';
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: msg,
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => {
      if (!userId) throw new Error('User not authenticated');
      return apiDeleteTransaction(userId, id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions(userId) });
      addToast({
        type: 'warning',
        title: 'Transaction Deleted',
        message: 'Record removed permanently from Supabase.',
      });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Could not delete transaction.';
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: msg,
      });
    },
  });

  const importMutation = useMutation({
    mutationFn: (txs: Omit<Transaction, 'id' | 'created_at'>[]) => {
      if (!userId) throw new Error('User not authenticated');
      return apiImportTransactions(userId, txs);
    },
    onSuccess: (count) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions(userId) });
      addToast({
        type: 'success',
        title: 'CSV Import Complete',
        message: `Successfully imported ${count} transactions to Supabase.`,
      });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Could not import transactions.';
      addToast({
        type: 'error',
        title: 'Import Failed',
        message: msg,
      });
    },
  });

  const addTransaction = async (
    txData: Omit<Transaction, 'id' | 'created_at'>,
    receiptFile?: File
  ): Promise<Transaction | null> => {
    try {
      return await addMutation.mutateAsync({ txData, receiptFile });
    } catch {
      return null;
    }
  };

  const editTransaction = async (
    id: string,
    updates: Partial<Transaction>,
    receiptFile?: File
  ): Promise<void> => {
    try {
      await editMutation.mutateAsync({ id, updates, receiptFile });
    } catch (err) {
      console.error(err);
    }
  };

  const deleteTransaction = async (id: string): Promise<void> => {
    try {
      await deleteMutation.mutateAsync(id);
    } catch (err) {
      console.error(err);
    }
  };

  const importTransactions = async (
    txs: Omit<Transaction, 'id' | 'created_at'>[]
  ): Promise<number> => {
    try {
      return await importMutation.mutateAsync(txs);
    } catch {
      return 0;
    }
  };

  return {
    transactions,
    isLoading,
    isFetching,
    error,
    refetch,
    addTransaction,
    editTransaction,
    deleteTransaction,
    importTransactions,
    isAdding: addMutation.isPending,
    isUpdating: editMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isImporting: importMutation.isPending,
  };
}
