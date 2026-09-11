import { useNotificationPreferences } from '../../hooks/useNotificationPreferences';
import { Bell, AlertTriangle, Calendar, Mail } from 'lucide-react';
import type { NotificationPreferences } from '../../types';

export function NotificationPreferencesView() {
  const { notificationPreferences, updateNotificationPreferences } = useNotificationPreferences();

  const toggle = (key: keyof NotificationPreferences) => {
    updateNotificationPreferences({
      [key]: !notificationPreferences[key],
    });
  };

  const notificationOptions: {
    key: keyof NotificationPreferences;
    title: string;
    description: string;
    icon: React.ReactNode;
  }[] = [
    {
      key: 'daily_reminder',
      title: 'Daily Expense Logging Reminder',
      description: 'Receive an evening prompt to log any cash or telebirr transactions before you sleep.',
      icon: <Bell className="w-5 h-5 text-emerald-400" />,
    },
    {
      key: 'overspend_alert',
      title: 'Budget Overspend & Caution Alerts',
      description: 'Get notified immediately when your category spending reaches 80% or blows the limit.',
      icon: <AlertTriangle className="w-5 h-5 text-amber-400" />,
    },
    {
      key: 'bill_reminder',
      title: 'Monthly Bill & Rent Payment Reminders',
      description: 'Alerts for Ethio Telecom fiber, apartment rent, and electricity utility payments.',
      icon: <Calendar className="w-5 h-5 text-blue-400" />,
    },
    {
      key: 'weekly_digest',
      title: 'Weekly Financial Health Digest',
      description: 'A weekly breakdown of your savings rate, net burn, and total cash flow.',
      icon: <Mail className="w-5 h-5 text-purple-400" />,
    },
  ];

  return (
    <div className="glass-panel rounded-3xl p-6 sm:p-7 border border-slate-800 space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-2xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
          <Bell className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-100">Notification Preferences</h3>
          <p className="text-xs text-slate-400">Control when and how FinTrack sends reminders and alerts</p>
        </div>
      </div>

      <div className="space-y-4">
        {notificationOptions.map((opt) => {
          const isEnabled = notificationPreferences[opt.key];
          return (
            <div
              key={opt.key}
              className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700/90 transition-all flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="p-2 rounded-xl bg-slate-800/80 shrink-0 mt-0.5">
                  {opt.icon}
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-100">{opt.title}</h4>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{opt.description}</p>
                </div>
              </div>

              {/* Toggle Switch */}
              <button
                type="button"
                onClick={() => toggle(opt.key)}
                className={`w-12 h-6 rounded-full transition-colors relative p-0.5 shrink-0 mt-1 cursor-pointer ${
                  isEnabled ? 'bg-emerald-500' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    isEnabled ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
