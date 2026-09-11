import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../lib/queryKeys';
import {
  fetchUserProfile,
  updateUserProfile as apiUpdateUserProfile,
} from '../services/financeService';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import type { UserProfile } from '../types';

export function useUserProfile() {
  const { user } = useAuth();
  const { addToast } = useUI();
  const queryClient = useQueryClient();
  const userId = user?.id;

  const {
    data: profile = null,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.profile(userId),
    queryFn: () =>
      userId
        ? fetchUserProfile(userId, user.email, user.user_metadata?.full_name)
        : Promise.resolve(null),
    enabled: Boolean(userId),
  });

  const updateMutation = useMutation({
    mutationFn: (updates: Partial<UserProfile>) => {
      if (!userId) throw new Error('User not authenticated');
      return apiUpdateUserProfile(userId, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profile(userId) });
      addToast({
        type: 'success',
        title: 'Profile Updated',
        message: 'Your settings have been saved to Supabase.',
      });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Failed to update profile.';
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: msg,
      });
    },
  });

  const updateProfile = async (updates: Partial<UserProfile>): Promise<void> => {
    try {
      await updateMutation.mutateAsync(updates);
    } catch (err) {
      console.error(err);
    }
  };

  return {
    profile: profile || {
      id: user?.id || '',
      email: user?.email || '',
      full_name: user?.user_metadata?.full_name || 'FinTrack User',
      avatar_url:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      currency: 'ETB',
      monthly_income_target: 70000,
    },
    isLoading,
    isFetching,
    error,
    refetch,
    updateProfile,
    isUpdating: updateMutation.isPending,
  };
}
