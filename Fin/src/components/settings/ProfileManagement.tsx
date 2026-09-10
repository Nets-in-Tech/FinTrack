import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useFinance } from '../../context/FinanceContext';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { User, Lock, Mail, Save, LogOut } from 'lucide-react';
import { getSupabaseClient } from '../../lib/supabase';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
];

export function ProfileManagement() {
  const { profile, signOut, updateProfile: authUpdateProfile } = useAuth();
  const { addToast } = useFinance();

  const [fullName, setFullName] = useState(profile?.full_name || 'FinTrack User');
  const [email, setEmail] = useState(profile?.email || '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || AVATAR_PRESETS[0]);
  const [monthlyTarget, setMonthlyTarget] = useState(profile?.monthly_income_target?.toString() || '70000');
  
  // Password change state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPass, setIsChangingPass] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setEmail(profile.email || '');
      setAvatarUrl(profile.avatar_url || AVATAR_PRESETS[0]);
      setMonthlyTarget(profile.monthly_income_target?.toString() || '70000');
    }
  }, [profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const { error } = await authUpdateProfile({
        full_name: fullName.trim(),
        avatar_url: avatarUrl,
        monthly_income_target: parseFloat(monthlyTarget) || 0,
      });

      if (error) throw error;

      addToast({
        type: 'success',
        title: 'Profile Updated',
        message: 'Your profile settings have been saved to Supabase.',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update profile.';
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: msg,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      setPasswordMsg('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg('Passwords do not match.');
      return;
    }

    setIsChangingPass(true);
    try {
      const supabase = getSupabaseClient();
      if (!supabase) throw new Error('Supabase client is not available.');

      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;

      setNewPassword('');
      setConfirmPassword('');
      setPasswordMsg('Password updated successfully!');
      addToast({
        type: 'success',
        title: 'Password Changed',
        message: 'Your account password has been updated securely in Supabase.',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update password.';
      setPasswordMsg(msg);
    } finally {
      setIsChangingPass(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    addToast({
      type: 'info',
      title: 'Signed Out',
      message: 'You have been securely signed out of FinTrack.',
    });
  };

  return (
    <div className="space-y-6">
      {/* Profile Details Form */}
      <div className="glass-panel rounded-3xl p-6 sm:p-7 border border-slate-800 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Personal Profile</h3>
              <p className="text-xs text-slate-400">Manage your name, avatar, and monthly income targets in Supabase</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-rose-500/15 text-slate-300 hover:text-rose-400 text-xs font-semibold border border-slate-700 hover:border-rose-500/30 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-5">
          {/* Avatar Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Profile Avatar
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <img
                src={avatarUrl}
                alt="Selected Avatar"
                className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-400 shadow-md shrink-0"
              />
              <div className="flex flex-wrap gap-2">
                {AVATAR_PRESETS.map((preset, idx) => (
                  <img
                    key={idx}
                    src={preset}
                    alt={`Preset ${idx + 1}`}
                    onClick={() => setAvatarUrl(preset)}
                    className={`w-10 h-10 rounded-xl object-cover cursor-pointer transition-all ${avatarUrl === preset ? 'border-2 border-emerald-400 scale-105' : 'opacity-60 hover:opacity-100 border border-slate-700'}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              prefixElement={<User className="w-4 h-4 text-slate-400" />}
            />

            <Input
              label="Email Address (Read-only)"
              type="email"
              disabled
              value={email}
              prefixElement={<Mail className="w-4 h-4 text-slate-400" />}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Monthly Income Target (ETB)"
              type="number"
              value={monthlyTarget}
              onChange={(e) => setMonthlyTarget(e.target.value)}
              prefixElement={<span className="text-xs font-bold text-emerald-400">ETB</span>}
            />

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Primary Currency
              </label>
              <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-700/80 text-xs font-semibold text-emerald-400 flex items-center justify-between">
                <span>ETB - Ethiopian Birr (ብር)</span>
                <span className="text-[10px] bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30">Default</span>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit" variant="primary" isLoading={isSaving}>
              <Save className="w-4 h-4" />
              <span>Save Profile Changes</span>
            </Button>
          </div>
        </form>
      </div>

      {/* Security & Password Change */}
      <div className="glass-panel rounded-3xl p-6 sm:p-7 border border-slate-800 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-purple-500/15 text-purple-400 border border-purple-500/30">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100">Security & Password</h3>
            <p className="text-xs text-slate-400">Update your account authentication credentials</p>
          </div>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="New Password"
              type="password"
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                setPasswordMsg('');
              }}
            />

            <Input
              label="Confirm New Password"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setPasswordMsg('');
              }}
            />
          </div>

          {passwordMsg && (
            <p className={`text-xs ${passwordMsg.includes('successfully') ? 'text-emerald-400' : 'text-rose-400'}`}>
              {passwordMsg}
            </p>
          )}

          <div className="pt-1 flex justify-end">
            <Button type="submit" variant="secondary" isLoading={isChangingPass}>
              <Lock className="w-4 h-4" />
              <span>Update Password</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
