import { useState } from 'react';
import { useTransactions } from '../../hooks/useTransactions';
import { useBudgets } from '../../hooks/useBudgets';
import { useSavings } from '../../hooks/useSavings';
import { useUserProfile } from '../../hooks/useUserProfile';
import { useUI } from '../../context/UIContext';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { 
  Database, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Download, 
  FileCode, 
  Save, 
  ShieldCheck
} from 'lucide-react';
import { 
  getSupabaseCredentials, 
  saveSupabaseCredentials, 
  testSupabaseConnection, 
  isSupabaseConfigured 
} from '../../lib/supabase';

export function DatabaseAndBackupHub() {
  const { transactions, refetch: refetchTransactions } = useTransactions();
  const { budgets, refetch: refetchBudgets } = useBudgets();
  const { savingsGoals, savingsTransfers, refetch: refetchSavings } = useSavings();
  const { profile, refetch: refetchProfile } = useUserProfile();
  const { addToast } = useUI();

  const creds = getSupabaseCredentials();
  const [supabaseUrl, setSupabaseUrl] = useState(creds.url);
  const [supabaseAnonKey, setSupabaseAnonKey] = useState(creds.anonKey);
  const [isTesting, setIsTesting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSchemaModalOpen, setIsSchemaModalOpen] = useState(false);

  const isConfigured = isSupabaseConfigured();

  const handleSaveAndTest = async () => {
    saveSupabaseCredentials(supabaseUrl, supabaseAnonKey);
    setIsTesting(true);
    const res = await testSupabaseConnection();
    setIsTesting(false);

    if (res.success) {
      addToast({
        type: 'success',
        title: 'Supabase Connected!',
        message: 'Successfully verified connection to your Supabase PostgreSQL database.',
      });
      await refetchProfile();
      await Promise.all([
        refetchTransactions(),
        refetchBudgets(),
        refetchSavings(),
      ]);
    } else {
      addToast({
        type: 'warning',
        title: 'Connection Check',
        message: res.message,
      });
    }
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    try {
      await Promise.all([
        refetchProfile(),
        refetchTransactions(),
        refetchBudgets(),
        refetchSavings(),
      ]);
      addToast({
        type: 'success',
        title: 'Cloud Synced',
        message: 'Successfully refreshed all financial records from Supabase.',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sync failed';
      addToast({
        type: 'error',
        title: 'Sync Failed',
        message: msg,
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleExportJsonBackup = () => {
    const backupData = {
      version: '2.0',
      exportedAt: new Date().toISOString(),
      currency: 'ETB',
      profile,
      transactions,
      budgets,
      savingsGoals,
      savingsTransfers,
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fintrack_supabase_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast({
      type: 'success',
      title: 'Backup Exported',
      message: 'Full JSON backup downloaded to your device.',
    });
  };

  return (
    <div className="space-y-6">
      {/* 1. Supabase Cloud Configuration Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-7 border border-slate-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Supabase Backend Integration</h3>
              <p className="text-xs text-slate-400">PostgreSQL cloud storage with Row-Level Security (RLS)</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border border-slate-700 bg-slate-900 w-fit">
            {isConfigured ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Cloud Active</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-amber-400">Requires .env Keys</span>
              </>
            )}
          </div>
        </div>

        {/* Info Banner */}
        <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 space-y-2">
          <div className="font-semibold text-emerald-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>Connected Supabase Schema:</span>
          </div>
          <p className="text-slate-400 text-[11px] leading-relaxed">
            Your application directly queries your PostgreSQL tables (<code className="text-slate-200 font-mono">profiles</code>, <code className="text-slate-200 font-mono">transactions</code>, <code className="text-slate-200 font-mono">budgets</code>, <code className="text-slate-200 font-mono">savings_goals</code>, <code className="text-slate-200 font-mono">savings_transfers</code>, <code className="text-slate-200 font-mono">notification_preferences</code>) and uploads receipts to the <code className="text-slate-200 font-mono">receipts</code> storage bucket.
          </p>
        </div>

        {/* Credentials Inputs */}
        <div className="space-y-4 pt-1">
          <Input
            label="Supabase Project URL"
            value={supabaseUrl}
            onChange={(e) => setSupabaseUrl(e.target.value)}
            placeholder="https://your-project-ref.supabase.co"
          />

          <Input
            label="Supabase Anon / Public Key"
            type="password"
            value={supabaseAnonKey}
            onChange={(e) => setSupabaseAnonKey(e.target.value)}
            placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsSchemaModalOpen(true)}
            >
              <FileCode className="w-4 h-4 text-teal-400" />
              <span>View Schema Details</span>
            </Button>

            <div className="flex items-center gap-2.5">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleManualSync}
                isLoading={isSyncing}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Sync Supabase Now</span>
              </Button>

              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleSaveAndTest}
                isLoading={isTesting}
              >
                <Save className="w-4 h-4" />
                <span>Save & Test Connection</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Backup & Data Export Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-7 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-blue-500/15 text-blue-400 border border-blue-500/30">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Export & Snapshot Backup</h3>
              <p className="text-xs text-slate-400">Download a full JSON snapshot of all your live records from Supabase</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button
            variant="outline"
            onClick={handleExportJsonBackup}
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Download Live JSON Backup</span>
          </Button>
        </div>
      </div>

      {/* SQL Schema Instructions Modal */}
      <Modal
        isOpen={isSchemaModalOpen}
        onClose={() => setIsSchemaModalOpen(false)}
        title="Supabase PostgreSQL Schema"
        description="The tables and triggers configured in supabase_schema.sql are actively used by the app."
        maxWidth="lg"
      >
        <div className="space-y-4 text-xs text-slate-300">
          <p>
            The project uses the SQL schema located at:
            <code className="block mt-1 p-2 rounded-xl bg-slate-950 font-mono text-emerald-400 border border-slate-800">
              supabase_schema.sql
            </code>
          </p>

          <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
            <h4 className="font-bold text-slate-100">Live Integrated Database Tables:</h4>
            <ul className="list-disc list-inside space-y-1 text-slate-400 text-[11px]">
              <li><strong>profiles</strong> — User name, email, avatar, monthly income target in ETB</li>
              <li><strong>transactions</strong> — Real-time expense, income, transfer ledger with receipts</li>
              <li><strong>budgets</strong> — Category monthly spending limits with alert thresholds</li>
              <li><strong>savings_goals</strong> — Milestones and savings target balances</li>
              <li><strong>savings_transfers</strong> — Historic deposit records linked to savings goals</li>
              <li><strong>notification_preferences</strong> — User alert configurations</li>
              <li><strong>receipts bucket</strong> — Supabase Storage for receipt images</li>
            </ul>
          </div>

          <div className="flex justify-end pt-2">
            <Button variant="primary" onClick={() => setIsSchemaModalOpen(false)}>
              Got it
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
