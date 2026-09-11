import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../lib/queryKeys';
import {
  fetchBudgets,
  addBudget as apiAddBudget,
  updateBudget as apiUpdateBudget,
  deleteBudget as apiDeleteBudget,
} from '../services/financeService';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import type { Budget } from '../types';

export function useBudgets() {
  const { user } = useAuth();
  const { addToast } = useUI();
  const queryClient = useQueryClient();
  const userId = user?.id;

  const {
    data: budgets = [],
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.budgets(userId),
    queryFn: () => (userId ? fetchBudgets(userId) : Promise.resolve([])),
    enabled: Boolean(userId),
  });

  const addMutation = useMutation({
    mutationFn: (budgetData: Omit<Budget, 'id' | 'created_at'>) => {
      if (!userId) throw new Error('User not authenticated');
      return apiAddBudget(userId, budgetData);
    },
    onSuccess: (newBudget) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.budgets(userId) });
      addToast({
        type: 'success',
        title: 'Budget Created',
        message: `Limit for ${newBudget.category} set to ${newBudget.limit_amount.toLocaleString()} ETB.`,
      });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Failed to create budget.';
      addToast({
        type: 'error',
        title: 'Budget Creation Error',
        message: msg,
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Budget> }) => {
      if (!userId) throw new Error('User not authenticated');
      return apiUpdateBudget(userId, id, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.budgets(userId) });
      addToast({
        type: 'info',
        title: 'Budget Updated',
        message: 'Spending limit modified in Supabase.',
      });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Failed to update budget.';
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
      return apiDeleteBudget(userId, id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.budgets(userId) });
      addToast({
        type: 'warning',
        title: 'Budget Removed',
        message: 'Category limit deleted from Supabase.',
      });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Failed to delete budget.';
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: msg,
      });
    },
  });

  const addBudget = async (budgetData: Omit<Budget, 'id' | 'created_at'>): Promise<Budget | null> => {
    try {
      return await addMutation.mutateAsync(budgetData);
    } catch {
      return null;
    }
  };

  const updateBudget = async (id: string, updates: Partial<Budget>): Promise<void> => {
    try {
      await updateMutation.mutateAsync({ id, updates });
    } catch (err) {
      console.error(err);
    }
  };

  const deleteBudget = async (id: string): Promise<void> => {
    try {
      await deleteMutation.mutateAsync(id);
    } catch (err) {
      console.error(err);
    }
  };

  return {
    budgets,
    isLoading,
    isFetching,
    error,
    refetch,
    addBudget,
    updateBudget,
    deleteBudget,
    isAdding: addMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}
