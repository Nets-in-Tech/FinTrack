export const queryKeys = {
  all: ['fintrack'] as const,
  transactions: (userId?: string) => ['transactions', userId] as const,
  budgets: (userId?: string) => ['budgets', userId] as const,
  savingsGoals: (userId?: string) => ['savings_goals', userId] as const,
  savingsTransfers: (userId?: string) => ['savings_transfers', userId] as const,
  notificationPreferences: (userId?: string) => ['notification_preferences', userId] as const,
  profile: (userId?: string) => ['profile', userId] as const,
};
