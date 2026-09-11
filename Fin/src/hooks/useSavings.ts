import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../lib/queryKeys';
import {
  fetchSavingsGoals,
  addSavingsGoal as apiAddSavingsGoal,
  updateSavingsGoal as apiUpdateSavingsGoal,
  deleteSavingsGoal as apiDeleteSavingsGoal,
  fetchSavingsTransfers,
  transferToSavingsGoal as apiTransferToSavingsGoal,
} from '../services/financeService';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import type { SavingsGoal, PaymentMethod } from '../types';

export function useSavings() {
  const { user } = useAuth();
  const { addToast } = useUI();
  const queryClient = useQueryClient();
  const userId = user?.id;

  const {
    data: savingsGoals = [],
    isLoading: isLoadingGoals,
    isFetching: isFetchingGoals,
    error: goalsError,
    refetch: refetchGoals,
  } = useQuery({
    queryKey: queryKeys.savingsGoals(userId),
    queryFn: () => (userId ? fetchSavingsGoals(userId) : Promise.resolve([])),
    enabled: Boolean(userId),
  });

  const {
    data: savingsTransfers = [],
    isLoading: isLoadingTransfers,
    isFetching: isFetchingTransfers,
    error: transfersError,
    refetch: refetchTransfers,
  } = useQuery({
    queryKey: queryKeys.savingsTransfers(userId),
    queryFn: () => (userId ? fetchSavingsTransfers(userId) : Promise.resolve([])),
    enabled: Boolean(userId),
  });

  const addGoalMutation = useMutation({
    mutationFn: (
      goalData: Omit<SavingsGoal, 'id' | 'created_at' | 'current_amount' | 'is_completed'>
    ) => {
      if (!userId) throw new Error('User not authenticated');
      return apiAddSavingsGoal(userId, goalData);
    },
    onSuccess: (newGoal) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.savingsGoals(userId) });
      addToast({
        type: 'success',
        title: 'Savings Goal Created',
        message: `Target "${newGoal.title}" (${newGoal.target_amount.toLocaleString()} ETB) saved to Supabase.`,
      });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Failed to create savings goal.';
      addToast({
        type: 'error',
        title: 'Goal Error',
        message: msg,
      });
    },
  });

  const updateGoalMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<SavingsGoal> }) => {
      if (!userId) throw new Error('User not authenticated');
      return apiUpdateSavingsGoal(userId, id, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.savingsGoals(userId) });
    },
    onError: (err: unknown) => {
      console.error('Update savings goal error:', err);
    },
  });

  const deleteGoalMutation = useMutation({
    mutationFn: (id: string) => {
      if (!userId) throw new Error('User not authenticated');
      return apiDeleteSavingsGoal(userId, id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.savingsGoals(userId) });
      addToast({
        type: 'warning',
        title: 'Goal Deleted',
        message: 'Savings goal removed from Supabase.',
      });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Failed to delete goal.';
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: msg,
      });
    },
  });

  const transferMutation = useMutation({
    mutationFn: ({
      goalId,
      amount,
      sourcePayment,
      note,
    }: {
      goalId: string;
      amount: number;
      sourcePayment: PaymentMethod;
      note?: string;
    }) => {
      if (!userId) throw new Error('User not authenticated');
      const targetGoal = savingsGoals.find((g) => g.id === goalId);
      if (!targetGoal) throw new Error('Target savings goal not found');

      return apiTransferToSavingsGoal(userId, targetGoal, amount, sourcePayment, note);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.savingsGoals(userId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.savingsTransfers(userId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions(userId) });

      const goal = savingsGoals.find((g) => g.id === variables.goalId);
      addToast({
        type: 'success',
        title: 'Funds Transferred!',
        message: `Added ${variables.amount.toLocaleString()} ETB to "${goal?.title || 'Goal'}".`,
      });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Transfer to savings failed.';
      addToast({
        type: 'error',
        title: 'Transfer Failed',
        message: msg,
      });
    },
  });

  const addSavingsGoal = async (
    goalData: Omit<SavingsGoal, 'id' | 'created_at' | 'current_amount' | 'is_completed'>
  ): Promise<SavingsGoal | null> => {
    try {
      return await addGoalMutation.mutateAsync(goalData);
    } catch {
      return null;
    }
  };

  const updateSavingsGoal = async (
    id: string,
    updates: Partial<SavingsGoal>
  ): Promise<void> => {
    try {
      await updateGoalMutation.mutateAsync({ id, updates });
    } catch (err) {
      console.error(err);
    }
  };

  const deleteSavingsGoal = async (id: string): Promise<void> => {
    try {
      await deleteGoalMutation.mutateAsync(id);
    } catch (err) {
      console.error(err);
    }
  };

  const transferToSavings = async (
    goalId: string,
    amount: number,
    sourcePayment: PaymentMethod,
    note?: string
  ): Promise<void> => {
    try {
      await transferMutation.mutateAsync({ goalId, amount, sourcePayment, note });
    } catch (err) {
      console.error(err);
    }
  };

  return {
    savingsGoals,
    savingsTransfers,
    isLoading: isLoadingGoals || isLoadingTransfers,
    isFetching: isFetchingGoals || isFetchingTransfers,
    error: goalsError || transfersError,
    refetchGoals,
    refetchTransfers,
    refetch: () => {
      refetchGoals();
      refetchTransfers();
    },
    addSavingsGoal,
    updateSavingsGoal,
    deleteSavingsGoal,
    transferToSavings,
    isAddingGoal: addGoalMutation.isPending,
    isUpdatingGoal: updateGoalMutation.isPending,
    isDeletingGoal: deleteGoalMutation.isPending,
    isTransferring: transferMutation.isPending,
  };
}
