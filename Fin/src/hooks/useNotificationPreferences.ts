import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../lib/queryKeys';
import {
  fetchNotificationPreferences,
  updateNotificationPreferences as apiUpdateNotificationPreferences,
  DEFAULT_NOTIFICATION_PREFS,
} from '../services/financeService';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import type { NotificationPreferences } from '../types';

export function useNotificationPreferences() {
  const { user } = useAuth();
  const { addToast } = useUI();
  const queryClient = useQueryClient();
  const userId = user?.id;

  const {
    data: notificationPreferences = DEFAULT_NOTIFICATION_PREFS,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.notificationPreferences(userId),
    queryFn: () =>
      userId ? fetchNotificationPreferences(userId) : Promise.resolve(DEFAULT_NOTIFICATION_PREFS),
    enabled: Boolean(userId),
  });

  const updateMutation = useMutation({
    mutationFn: (prefs: Partial<NotificationPreferences>) => {
      if (!userId) throw new Error('User not authenticated');
      return apiUpdateNotificationPreferences(userId, prefs);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notificationPreferences(userId) });
      addToast({
        type: 'info',
        title: 'Notification Settings',
        message: 'Alert preferences updated in Supabase.',
      });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Failed to update alert settings.';
      addToast({
        type: 'error',
        title: 'Settings Error',
        message: msg,
      });
    },
  });

  const updateNotificationPreferences = async (
    prefs: Partial<NotificationPreferences>
  ): Promise<void> => {
    try {
      await updateMutation.mutateAsync(prefs);
    } catch (err) {
      console.error(err);
    }
  };

  return {
    notificationPreferences,
    isLoading,
    isFetching,
    error,
    refetch,
    updateNotificationPreferences,
    isUpdating: updateMutation.isPending,
  };
}
