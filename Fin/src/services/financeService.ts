import { getSupabaseClient, uploadReceiptImage } from '../lib/supabase';
import type {
  Transaction,
  Budget,
  SavingsGoal,
  SavingsTransfer,
  NotificationPreferences,
  UserProfile,
  PaymentMethod,
} from '../types';
import { format } from 'date-fns';

export const DEFAULT_NOTIFICATION_PREFS: NotificationPreferences = {
  daily_reminder: true,
  overspend_alert: true,
  bill_reminder: true,
  weekly_digest: false,
};

// ==========================================
// TRANSACTIONS SERVICE
// ==========================================
export async function fetchTransactions(userId: string): Promise<Transaction[]> {
  const supabase = getSupabaseClient();
  if (!supabase || !userId) return [];

  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false });

  if (error) {
    console.error('Error fetching transactions:', error);
    throw error;
  }

  return (data || []).map((t) => ({
    id: t.id,
    user_id: t.user_id,
    amount: Number(t.amount),
    type: t.type,
    category: t.category,
    payment_method: t.payment_method,
    description: t.description,
    notes: t.notes,
    date: t.date,
    receipt_url: t.receipt_url,
    created_at: t.created_at,
  }));
}

export async function addTransaction(
  userId: string,
  txData: Omit<Transaction, 'id' | 'created_at'>,
  receiptFile?: File
): Promise<Transaction> {
  const supabase = getSupabaseClient();
  if (!supabase || !userId) throw new Error('User not authenticated or Supabase not configured');

  let receiptUrl = txData.receipt_url;
  if (receiptFile) {
    const uploadedUrl = await uploadReceiptImage(receiptFile, userId);
    if (uploadedUrl) receiptUrl = uploadedUrl;
  }

  const { data, error } = await supabase
    .from('transactions')
    .insert({
      user_id: userId,
      amount: txData.amount,
      type: txData.type,
      category: txData.category,
      payment_method: txData.payment_method,
      description: txData.description,
      notes: txData.notes,
      date: txData.date,
      receipt_url: receiptUrl,
    })
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    user_id: data.user_id,
    amount: Number(data.amount),
    type: data.type,
    category: data.category,
    payment_method: data.payment_method,
    description: data.description,
    notes: data.notes,
    date: data.date,
    receipt_url: data.receipt_url,
    created_at: data.created_at,
  };
}

export async function updateTransaction(
  userId: string,
  id: string,
  updates: Partial<Transaction>,
  receiptFile?: File
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase || !userId) throw new Error('User not authenticated or Supabase not configured');

  const finalUpdates = { ...updates };
  if (receiptFile) {
    const uploadedUrl = await uploadReceiptImage(receiptFile, userId);
    if (uploadedUrl) finalUpdates.receipt_url = uploadedUrl;
  }

  const { error } = await supabase
    .from('transactions')
    .update({
      ...finalUpdates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('user_id', userId);

  if (error) throw error;
}

export async function deleteTransaction(userId: string, id: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase || !userId) throw new Error('User not authenticated or Supabase not configured');

  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) throw error;
}

export async function importTransactions(
  userId: string,
  txs: Omit<Transaction, 'id' | 'created_at'>[]
): Promise<number> {
  const supabase = getSupabaseClient();
  if (!supabase || !userId) throw new Error('User not authenticated or Supabase not configured');

  const rowsToInsert = txs.map((t) => ({
    user_id: userId,
    amount: t.amount,
    type: t.type,
    category: t.category,
    payment_method: t.payment_method,
    description: t.description,
    notes: t.notes,
    date: t.date,
    receipt_url: t.receipt_url,
  }));

  const { data, error } = await supabase
    .from('transactions')
    .insert(rowsToInsert)
    .select();

  if (error) throw error;

  return data?.length || txs.length;
}

// ==========================================
// BUDGETS SERVICE
// ==========================================
export async function fetchBudgets(userId: string): Promise<Budget[]> {
  const supabase = getSupabaseClient();
  if (!supabase || !userId) return [];

  const { data, error } = await supabase
    .from('budgets')
    .select('*')
    .eq('user_id', userId);

  if (error) {
    console.error('Error fetching budgets:', error);
    throw error;
  }

  return (data || []).map((b) => ({
    id: b.id,
    user_id: b.user_id,
    category: b.category,
    limit_amount: Number(b.limit_amount),
    period: b.period,
    alert_threshold: b.alert_threshold,
    created_at: b.created_at,
  }));
}

export async function addBudget(
  userId: string,
  budgetData: Omit<Budget, 'id' | 'created_at'>
): Promise<Budget> {
  const supabase = getSupabaseClient();
  if (!supabase || !userId) throw new Error('User not authenticated or Supabase not configured');

  const { data, error } = await supabase
    .from('budgets')
    .upsert(
      {
        user_id: userId,
        category: budgetData.category,
        limit_amount: budgetData.limit_amount,
        period: budgetData.period || 'monthly',
        alert_threshold: budgetData.alert_threshold || 80,
      },
      {
        onConflict: 'user_id,category,period',
      }
    )
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    user_id: data.user_id,
    category: data.category,
    limit_amount: Number(data.limit_amount),
    period: data.period,
    alert_threshold: data.alert_threshold,
    created_at: data.created_at,
  };
}

export async function updateBudget(
  userId: string,
  id: string,
  updates: Partial<Budget>
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase || !userId) throw new Error('User not authenticated or Supabase not configured');

  const { error } = await supabase
    .from('budgets')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('user_id', userId);

  if (error) throw error;
}

export async function deleteBudget(userId: string, id: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase || !userId) throw new Error('User not authenticated or Supabase not configured');

  const { error } = await supabase
    .from('budgets')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) throw error;
}

// ==========================================
// SAVINGS SERVICE
// ==========================================
export async function fetchSavingsGoals(userId: string): Promise<SavingsGoal[]> {
  const supabase = getSupabaseClient();
  if (!supabase || !userId) return [];

  const { data, error } = await supabase
    .from('savings_goals')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching savings goals:', error);
    throw error;
  }

  return (data || []).map((g) => ({
    id: g.id,
    user_id: g.user_id,
    title: g.title,
    target_amount: Number(g.target_amount),
    current_amount: Number(g.current_amount),
    target_date: g.target_date,
    category: g.category,
    icon: g.icon,
    color: g.color,
    is_completed: g.is_completed,
    created_at: g.created_at,
  }));
}

export async function addSavingsGoal(
  userId: string,
  goalData: Omit<SavingsGoal, 'id' | 'created_at' | 'current_amount' | 'is_completed'>
): Promise<SavingsGoal> {
  const supabase = getSupabaseClient();
  if (!supabase || !userId) throw new Error('User not authenticated or Supabase not configured');

  const { data, error } = await supabase
    .from('savings_goals')
    .insert({
      user_id: userId,
      title: goalData.title,
      target_amount: goalData.target_amount,
      current_amount: 0,
      target_date: goalData.target_date || null,
      category: goalData.category || 'general',
      icon: goalData.icon || 'Target',
      color: goalData.color || '#10b981',
      is_completed: false,
    })
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    user_id: data.user_id,
    title: data.title,
    target_amount: Number(data.target_amount),
    current_amount: Number(data.current_amount),
    target_date: data.target_date,
    category: data.category,
    icon: data.icon,
    color: data.color,
    is_completed: data.is_completed,
    created_at: data.created_at,
  };
}

export async function updateSavingsGoal(
  userId: string,
  id: string,
  updates: Partial<SavingsGoal>
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase || !userId) throw new Error('User not authenticated or Supabase not configured');

  const { error } = await supabase
    .from('savings_goals')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('user_id', userId);

  if (error) throw error;
}

export async function deleteSavingsGoal(userId: string, id: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase || !userId) throw new Error('User not authenticated or Supabase not configured');

  const { error } = await supabase
    .from('savings_goals')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) throw error;
}

export async function fetchSavingsTransfers(userId: string): Promise<SavingsTransfer[]> {
  const supabase = getSupabaseClient();
  if (!supabase || !userId) return [];

  const { data, error } = await supabase
    .from('savings_transfers')
    .select('*')
    .eq('user_id', userId)
    .order('transfer_date', { ascending: false });

  if (error) {
    console.error('Error fetching savings transfers:', error);
    throw error;
  }

  return (data || []).map((st) => ({
    id: st.id,
    user_id: st.user_id,
    goal_id: st.goal_id,
    amount: Number(st.amount),
    source_payment_method: st.source_payment_method,
    note: st.note,
    transfer_date: st.transfer_date,
    created_at: st.created_at,
  }));
}

export async function transferToSavingsGoal(
  userId: string,
  goal: SavingsGoal,
  amount: number,
  sourcePayment: PaymentMethod,
  note?: string
): Promise<{ transfer: SavingsTransfer; transaction?: Transaction }> {
  const supabase = getSupabaseClient();
  if (!supabase || !userId) throw new Error('User not authenticated or Supabase not configured');

  const newCurrent = goal.current_amount + amount;
  const isCompleted = newCurrent >= goal.target_amount;
  const todayStr = format(new Date(), 'yyyy-MM-dd');

  // 1. Insert Savings Transfer Log
  const { data: stData, error: stErr } = await supabase
    .from('savings_transfers')
    .insert({
      user_id: userId,
      goal_id: goal.id,
      amount,
      source_payment_method: sourcePayment,
      note: note || `Transfer to ${goal.title}`,
      transfer_date: todayStr,
    })
    .select()
    .single();

  if (stErr) throw stErr;

  // 2. Update Goal Current Amount & Completed Status
  const { error: sgErr } = await supabase
    .from('savings_goals')
    .update({
      current_amount: newCurrent,
      is_completed: isCompleted,
      updated_at: new Date().toISOString(),
    })
    .eq('id', goal.id)
    .eq('user_id', userId);

  if (sgErr) throw sgErr;

  // 3. Log ledger transaction for this transfer
  const { data: txData, error: txErr } = await supabase
    .from('transactions')
    .insert({
      user_id: userId,
      amount,
      type: 'transfer',
      category: 'Savings & Investment',
      payment_method: sourcePayment,
      description: `Savings Transfer: ${goal.title}`,
      notes: note || 'Moved funds into savings bucket',
      date: todayStr,
    })
    .select()
    .single();

  if (txErr) {
    console.warn('Failed to log transfer transaction:', txErr);
  }

  const transfer: SavingsTransfer = {
    id: stData.id,
    user_id: stData.user_id,
    goal_id: stData.goal_id,
    amount: Number(stData.amount),
    source_payment_method: stData.source_payment_method,
    note: stData.note,
    transfer_date: stData.transfer_date,
    created_at: stData.created_at,
  };

  const transaction: Transaction | undefined = txData
    ? {
        id: txData.id,
        user_id: txData.user_id,
        amount: Number(txData.amount),
        type: txData.type,
        category: txData.category,
        payment_method: txData.payment_method,
        description: txData.description,
        notes: txData.notes,
        date: txData.date,
        receipt_url: txData.receipt_url,
        created_at: txData.created_at,
      }
    : undefined;

  return { transfer, transaction };
}

// ==========================================
// NOTIFICATION PREFERENCES SERVICE
// ==========================================
export async function fetchNotificationPreferences(
  userId: string
): Promise<NotificationPreferences> {
  const supabase = getSupabaseClient();
  if (!supabase || !userId) return DEFAULT_NOTIFICATION_PREFS;

  const { data, error } = await supabase
    .from('notification_preferences')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching notification preferences:', error);
  }

  if (data) {
    return {
      daily_reminder: data.daily_reminder ?? true,
      overspend_alert: data.overspend_alert ?? true,
      bill_reminder: data.bill_reminder ?? true,
      weekly_digest: data.weekly_digest ?? false,
    };
  }

  return DEFAULT_NOTIFICATION_PREFS;
}

export async function updateNotificationPreferences(
  userId: string,
  prefs: Partial<NotificationPreferences>
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase || !userId) throw new Error('User not authenticated or Supabase not configured');

  const { error } = await supabase
    .from('notification_preferences')
    .upsert(
      {
        user_id: userId,
        ...prefs,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: 'user_id',
      }
    );

  if (error) throw error;
}

// ==========================================
// PROFILE SERVICE
// ==========================================
export async function fetchUserProfile(
  userId: string,
  userEmail?: string,
  userMetaName?: string
): Promise<UserProfile | null> {
  const supabase = getSupabaseClient();
  if (!supabase || !userId) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching profile:', error);
  }

  if (data) {
    return {
      id: data.id,
      email: data.email || userEmail || '',
      full_name: data.full_name || userMetaName || 'FinTrack User',
      avatar_url: data.avatar_url,
      currency: data.currency || 'ETB',
      monthly_income_target: data.monthly_income_target
        ? Number(data.monthly_income_target)
        : 0,
      created_at: data.created_at,
    };
  }

  // Fallback profile if record does not exist
  const fallbackProfile: UserProfile = {
    id: userId,
    email: userEmail || '',
    full_name: userMetaName || userEmail?.split('@')[0] || 'FinTrack User',
    avatar_url:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    currency: 'ETB',
    monthly_income_target: 70000,
  };

  try {
    await supabase.from('profiles').upsert({
      id: fallbackProfile.id,
      email: fallbackProfile.email,
      full_name: fallbackProfile.full_name,
      avatar_url: fallbackProfile.avatar_url,
      currency: fallbackProfile.currency,
      monthly_income_target: fallbackProfile.monthly_income_target,
    });
  } catch (upsertErr) {
    console.warn('Profile fallback upsert skipped:', upsertErr);
  }

  return fallbackProfile;
}

export async function updateUserProfile(
  userId: string,
  updates: Partial<UserProfile>
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase || !userId) throw new Error('User not authenticated or Supabase not configured');

  const { error } = await supabase
    .from('profiles')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);

  if (error) throw error;
}
