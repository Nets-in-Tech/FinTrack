import { useState } from 'react';
import { useFinanceStore } from '../../store/useFinanceStore';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { 
  Database, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Download, 
  RotateCcw, 
  FileCode, 
  Save, 
  ShieldCheck,
  Trash2
} from 'lucide-react';
import { 
  getSupabaseCredentials, 
  saveSupabaseCredentials, 
  testSupabaseConnection, 
  isSupabaseConfigured 
} from '../../lib/supabase';

export function DatabaseAndBackupHub() {
  const { 
    transactions, 
    budgets, 
    savingsGoals, 
    profile, 
    resetToDemoData, 
    syncWithSupabase, 
    addToast 
  } = useFinanceStore();

  const creds = getSupabaseCredentials();
  const [supabaseUrl, setSupabaseUrl] = useState(creds.url);
  const [supabaseAnonKey, setSupabaseAnonKey] = useState(creds.anonKey);
  const [isTesting, setIsTesting] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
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
      syncWithSupabase();
    } else {
      addToast({
        type: 'warning',
        title: 'Connection Check',
        message: res.message,
      });
    }
  };

  const handleExportJsonBackup = () => {
    const backupData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      currency: 'ETB',
      profile,
      transactions,
      budgets,
      savingsGoals,
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fintrack_complete_backup_${new Date().toISOString().split('T')[0]}.json`;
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
                <span className="text-amber-400">Demo Storage</span>
              </>
            )}
          </div>
        </div>

        {/* Info Banner */}
        <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 space-y-2">
          <div className="font-semibold text-emerald-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>How to Connect Your Supabase Project:</span>
          </div>
          <ol className="list-decimal list-inside space-y-1 text-slate-400 text-[11px] leading-relaxed">
            <li>Create a project on <a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-emerald-400 underline">supabase.com</a>.</li>
            <li>Run the SQL script from <code className="text-slate-200 font-mono">supabase_schema.sql</code> in the Supabase SQL Editor.</li>
            <li>Paste your <strong>Project URL</strong> and <strong>Anon Public Key</strong> below and click "Save & Test Connection".</li>
          </ol>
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
              <span>View Schema Instructions</span>
            </Button>

            <div className="flex items-center gap-2.5">
              {isConfigured && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => syncWithSupabase()}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Sync Now</span>
                </Button>
              )}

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
              <h3 className="text-base font-bold text-slate-100">Export & Data Backup</h3>
              <p className="text-xs text-slate-400">Download a full snapshot of your ledger, budgets, and savings goals</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button
            variant="outline"
            onClick={handleExportJsonBackup}
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Download JSON Backup Archive</span>
          </Button>
        </div>
      </div>

      {/* 3. Demo Data Reset Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-7 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-100">Reset Demo Data</h3>
          <p className="text-xs text-slate-400">
            Re-populate your local database with sample Ethiopian transactions, budgets, and savings goals.
          </p>
        </div>

        <Button
          variant="danger"
          onClick={() => setIsResetConfirmOpen(true)}
          className="shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset to Demo Data</span>
        </Button>
      </div>

      {/* Reset Confirmation Dialog */}
      <Modal
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        title="Reset to Sample Demo Data?"
        description="This will restore the original demo records (telebirr, CBE, cash transactions and sample budgets)."
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-300">
            Any custom transactions created during this demo session will be replaced by the default sample data.
          </p>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setIsResetConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                resetToDemoData();
                setIsResetConfirmOpen(false);
              }}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Confirm Reset</span>
            </Button>
          </div>
        </div>
      </Modal>

      {/* SQL Schema Instructions Modal */}
      <Modal
        isOpen={isSchemaModalOpen}
        onClose={() => setIsSchemaModalOpen(false)}
        title="Supabase Database Schema (supabase_schema.sql)"
        description="The complete SQL setup script has been generated in your workspace root."
        maxWidth="lg"
      >
        <div className="space-y-4 text-xs text-slate-300">
          <p>
            You can find the ready-to-run SQL script in your project root at:
            <code className="block mt-1 p-2 rounded-xl bg-slate-950 font-mono text-emerald-400 border border-slate-800">
              supabase_schema.sql
            </code>
          </p>

          <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
            <h4 className="font-bold text-slate-100">What is included in the SQL script:</h4>
            <ul className="list-disc list-inside space-y-1 text-slate-400 text-[11px]">
              <li><strong>profiles</strong> table with automated trigger on signup</li>
              <li><strong>transactions</strong> table with category, payment_method, and receipt_url</li>
              <li><strong>budgets</strong> table with unique category periods and thresholds</li>
              <li><strong>savings_goals</strong> &amp; <strong>savings_transfers</strong> tables</li>
              <li><strong>notification_preferences</strong> table</li>
              <li><strong>Row Level Security (RLS)</strong> policies on all tables</li>
              <li><strong>receipts</strong> Supabase storage bucket configuration</li>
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
