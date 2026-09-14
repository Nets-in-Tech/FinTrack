import { useState } from 'react';
import { ProfileManagement } from '../components/settings/ProfileManagement';
import { NotificationPreferencesView } from '../components/settings/NotificationPreferencesView';
import { 
  Settings, 
  User, 
  Bell, 
  ShieldCheck 
} from 'lucide-react';
import { cn } from '../lib/utils';

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'profile' | 'connections' | 'notifications' | 'database'>('profile');

  const tabs = [
    { id: 'profile', label: 'Profile & Security', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-purple-500/15 text-purple-400 border border-purple-500/30">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">Settings & Middleware Hub</h2>
            <p className="text-xs text-slate-400">
              Manage your personal profile, linked wallets, alerts, and Supabase cloud backend.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>PostgreSQL RLS Active</span>
        </div>
      </div>

      {/* Tabs Selector Navigation */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-950/90 border border-slate-800 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer",
              activeTab === tab.id
                ? "bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
            )}
          >
            <tab.icon className="w-4 h-4 shrink-0" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Panels Content */}
      <div className="animate-modal-in">
        {activeTab === 'profile' && <ProfileManagement />}
        {activeTab === 'notifications' && <NotificationPreferencesView />}
      </div>
    </div>
  );
}
