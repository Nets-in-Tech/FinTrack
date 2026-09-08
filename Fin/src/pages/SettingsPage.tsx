import { useState } from 'react';
import { Settings, Database, CheckCircle2, RotateCcw, AlertCircle, Save } from 'lucide-react';
import { useFinanceStore } from '../store/useFinanceStore';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { 
  getSupabaseCredentials, 
  saveSupabaseCredentials, 
  testSupabaseConnection, 
  isSupabaseConfigured 
} from '../lib/supabase';

export function SettingsPage() {
  const { profile, updateProfile, resetToDemoData, syncWithSupabase, addToast } = useFinanceStore();

  const creds = getSupabaseCredentials();
  const [supabaseUrl, setSupabaseUrl] = useState(creds.url);
  const [supabaseAnonKey, setSupabaseAnonKey] = useState(creds.anonKey);
  const [isTesting, setIsTesting] = useState(false);
  const [fullName, setFullName] = useState(profile.full_name);
  const [email, setEmail] = useState(profile.email);

  const handleSaveSupabase = async () => {
    saveSupabaseCredentials(supabaseUrl, supabaseAnonKey);
    setIsTesting(true);
    const res = await testSupabaseConnection();
    setIsTesting(false);

    if (res.success) {
      addToast({
        type: 'success',
        title: 'Supabase Connected!',
        message: 'Successfully connected to your Supabase project.',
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

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ full_name: fullName, email });
  };

  const isConfigured = isSupabaseConfigured();

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex items-center gap-3 p-6 rounded-3xl bg-slate-900/80 border border-slate-800">
        <div className="p-3 rounded-2xl bg-slate-800 text-slate-200 border border-slate-700">
          <Settings className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-100">Settings & Connections</h2>
          <p className="text-xs text-slate-400">Configure profile, cloud backend, and preferences</p>
        </div>
      </div>

      {/* Supabase Database Settings Card */}
      <div className="glass-panel rounded-3xl p-6 border border-slate-800/80 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100">Supabase Backend Configuration</h3>
              <p className="text-xs text-slate-400">Connect to your Supabase PostgreSQL database</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border border-slate-700 bg-slate-900">
            {isConfigured ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Cloud Active</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-amber-400">Demo Mode</span>
              </>
            )}
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 text-xs text-slate-400 space-y-1">
          <p className="font-semibold text-slate-300">Quick Setup Instructions:</p>
          <p>1. Open your Supabase project dashboard → Project Settings → API.</p>
          <p>2. Copy your <strong>Project URL</strong> and <strong>Anon Public Key</strong> and paste below.</p>
          <p>3. Run the SQL script from <code className="text-emerald-400 font-mono">supabase_schema.sql</code> in your Supabase SQL Editor.</p>
        </div>

        <div className="space-y-3 pt-2">
          <Input
            label="Supabase Project URL"
            value={supabaseUrl}
            onChange={(e) => setSupabaseUrl(e.target.value)}
            placeholder="https://your-project.supabase.co"
          />

          <Input
            label="Supabase Anon / Public API Key"
            type="password"
            value={supabaseAnonKey}
            onChange={(e) => setSupabaseAnonKey(e.target.value)}
            placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
          />

          <div className="flex items-center gap-3 pt-2">
            <Button
              variant="primary"
              onClick={handleSaveSupabase}
              isLoading={isTesting}
            >
              <Save className="w-4 h-4" />
              <span>Save & Test Connection</span>
            </Button>

            {isConfigured && (
              <Button
                variant="outline"
                onClick={() => syncWithSupabase()}
              >
                Sync Now
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Profile Management Card */}
      <div className="glass-panel rounded-3xl p-6 border border-slate-800/80 space-y-4">
        <h3 className="text-sm font-bold text-slate-100">Profile Settings</h3>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <Input
            label="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />

          <Input
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Button type="submit" variant="secondary">
            Save Profile
          </Button>
        </form>
      </div>

      {/* Demo Data Reset Card */}
      <div className="glass-panel rounded-3xl p-6 border border-slate-800/80 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-100">Reset Demo Data</h3>
          <p className="text-xs text-slate-400">Restore the initial Ethiopian sample transactions & budgets</p>
        </div>
        <Button variant="danger" onClick={resetToDemoData}>
          <RotateCcw className="w-4 h-4" />
          <span>Reset Demo</span>
        </Button>
      </div>
    </div>
  );
}
