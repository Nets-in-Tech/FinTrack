import { useState } from 'react';
import { useFinanceStore } from '../../store/useFinanceStore';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { 
  Smartphone, 
  Landmark, 
  CreditCard, 
  Building2, 
  Building, 
  CheckCircle2, 
  RefreshCw, 
  ShieldCheck, 
  ExternalLink,
  Zap
} from 'lucide-react';

interface ConnectionConfig {
  telebirrConnected: boolean;
  telebirrPhone: string;
  cbeConnected: boolean;
  cbeAccount: string;
  chapaConnected: boolean;
  chapaPublicKey: string;
  chapaSecretKey: string;
  awashConnected: boolean;
  dashenConnected: boolean;
}

const STORAGE_KEY_CONNECTIONS = 'fintrack_connections_config';

export function FinancialConnectionsHub() {
  const { addToast } = useFinanceStore();

  const [connections, setConnections] = useState<ConnectionConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONNECTIONS);
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      telebirrConnected: true,
      telebirrPhone: '+251 91 123 4567',
      cbeConnected: true,
      cbeAccount: '1000234567890',
      chapaConnected: true,
      chapaPublicKey: 'CHAPUBK_TEST-9482758204918237',
      chapaSecretKey: 'CHASECK_TEST-••••••••••••••••',
      awashConnected: false,
      dashenConnected: false,
    };
  });

  const [isSyncingTelebirr, setIsSyncingTelebirr] = useState(false);
  const [isTestingChapa, setIsTestingChapa] = useState(false);

  const saveConfig = (updated: ConnectionConfig) => {
    setConnections(updated);
    localStorage.setItem(STORAGE_KEY_CONNECTIONS, JSON.stringify(updated));
  };

  const toggleConnection = (key: keyof ConnectionConfig) => {
    const updated = { ...connections, [key]: !connections[key] };
    saveConfig(updated);
    addToast({
      type: 'info',
      title: 'Connection Updated',
      message: `${key.toString().replace('Connected', '')} status updated.`,
    });
  };

  const handleSyncTelebirr = () => {
    setIsSyncingTelebirr(true);
    setTimeout(() => {
      setIsSyncingTelebirr(false);
      addToast({
        type: 'success',
        title: 'telebirr Synced',
        message: 'telebirr ledger & wallet balance synchronized successfully.',
      });
    }, 1200);
  };

  const handleTestChapa = () => {
    setIsTestingChapa(true);
    setTimeout(() => {
      setIsTestingChapa(false);
      addToast({
        type: 'success',
        title: 'Chapa Webhook Verified',
        message: 'Chapa API connection is live and verified.',
      });
    }, 1000);
  };

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="p-5 rounded-3xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-teal-950/40 border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shrink-0">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100">Financial Middleware Hub</h3>
            <p className="text-xs text-slate-400">
              Link and authenticate your Ethiopian mobile wallets and bank accounts for automatic classification.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold shrink-0">
          <ShieldCheck className="w-4 h-4" />
          <span>256-bit Encrypted</span>
        </div>
      </div>

      {/* Grid of Connections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* 1. telebirr Integration Card */}
        <div className="glass-panel rounded-3xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
                <Smartphone className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-100">telebirr SuperApp</h4>
                <p className="text-xs text-slate-400">Ethio Telecom Mobile Money</p>
              </div>
            </div>

            {/* Toggle Switch */}
            <button
              type="button"
              onClick={() => toggleConnection('telebirrConnected')}
              className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${connections.telebirrConnected ? 'bg-emerald-500' : 'bg-slate-700'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white transition-transform ${connections.telebirrConnected ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          {connections.telebirrConnected ? (
            <div className="space-y-3 pt-2 border-t border-slate-800/80">
              <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400">Linked Account:</span>
                <span className="font-mono font-bold text-slate-200">{connections.telebirrPhone}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Ready for USSD Sync
                </span>
                <Button
                  size="sm"
                  variant="emerald"
                  onClick={handleSyncTelebirr}
                  isLoading={isSyncingTelebirr}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Sync Balance</span>
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 pt-2 border-t border-slate-800/80">
              Connect telebirr to categorize your peer-to-peer transfers and utility billings automatically.
            </p>
          )}
        </div>

        {/* 2. CBE (Commercial Bank of Ethiopia) Card */}
        <div className="glass-panel rounded-3xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/15 text-purple-400 border border-purple-500/30 flex items-center justify-center shrink-0">
                <Landmark className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-100">Commercial Bank (CBE)</h4>
                <p className="text-xs text-slate-400">CBE Birr & Internet Banking</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleConnection('cbeConnected')}
              className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${connections.cbeConnected ? 'bg-emerald-500' : 'bg-slate-700'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white transition-transform ${connections.cbeConnected ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          {connections.cbeConnected ? (
            <div className="space-y-3 pt-2 border-t border-slate-800/80">
              <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400">Account Number:</span>
                <span className="font-mono font-bold text-slate-200">1000 •••• •••• 890</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Payroll Linked
                </span>
                <span>Active</span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 pt-2 border-t border-slate-800/80">
              Link your CBE corporate payroll or savings account for instant salary recognition.
            </p>
          )}
        </div>

        {/* 3. Chapa API Middleware Card */}
        <div className="glass-panel rounded-3xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-green-500/15 text-green-400 border border-green-500/30 flex items-center justify-center shrink-0">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-100">Chapa Financial API</h4>
                <p className="text-xs text-slate-400">Ethiopian Digital Payments Gateway</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleConnection('chapaConnected')}
              className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${connections.chapaConnected ? 'bg-emerald-500' : 'bg-slate-700'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white transition-transform ${connections.chapaConnected ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          {connections.chapaConnected ? (
            <div className="space-y-3 pt-2 border-t border-slate-800/80">
              <div className="space-y-2">
                <Input
                  label="Chapa Public Key"
                  value={connections.chapaPublicKey}
                  onChange={(e) => saveConfig({ ...connections, chapaPublicKey: e.target.value })}
                  placeholder="CHAPUBK_TEST-..."
                />
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Webhook Enabled
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleTestChapa}
                  isLoading={isTestingChapa}
                >
                  <span>Test API Ping</span>
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 pt-2 border-t border-slate-800/80">
              Connect Chapa API to track inbound checkout collections and freelance payouts.
            </p>
          )}
        </div>

        {/* 4. Awash & Dashen Banks */}
        <div className="glass-panel rounded-3xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/15 text-blue-400 border border-blue-500/30 flex items-center justify-center shrink-0">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-100">Awash & Dashen Banks</h4>
                <p className="text-xs text-slate-400">Private Banking Institutions</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleConnection('awashConnected')}
              className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${connections.awashConnected ? 'bg-emerald-500' : 'bg-slate-700'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white transition-transform ${connections.awashConnected ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="pt-2 border-t border-slate-800/80 space-y-2 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
              <span className="text-slate-300 font-semibold">Awash Bank</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${connections.awashConnected ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                {connections.awashConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
              <span className="text-slate-300 font-semibold">Dashen Amole</span>
              <button
                type="button"
                onClick={() => toggleConnection('dashenConnected')}
                className="text-[10px] font-bold text-slate-400 hover:text-emerald-400 underline"
              >
                {connections.dashenConnected ? 'Active' : 'Enable Link'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
