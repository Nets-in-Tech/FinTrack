import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFinanceStore } from '../store/useFinanceStore';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { 
  TrendingUp, 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  ShieldCheck, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';

export function AuthPage() {
  const navigate = useNavigate();
  const { updateProfile, addToast, syncWithSupabase } = useFinanceStore();

  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const isCloudActive = isSupabaseConfigured();

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    const supabase = getSupabaseClient();

    try {
      if (mode === 'signin') {
        if (supabase && isCloudActive) {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });
          if (error) throw error;
          if (data.user) {
            updateProfile({ email: data.user.email || email });
            await syncWithSupabase();
          }
        } else {
          // Local demo sign in
          updateProfile({ email: email.trim(), full_name: email.split('@')[0] });
        }

        addToast({
          type: 'success',
          title: 'Welcome Back!',
          message: 'Signed in successfully to FinTrack.',
        });
        navigate('/dashboard');
      } else if (mode === 'signup') {
        if (supabase && isCloudActive) {
          const { data, error } = await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
              data: {
                full_name: fullName.trim() || email.split('@')[0],
              },
            },
          });
          if (error) throw error;
          if (data.user) {
            updateProfile({ 
              email: data.user.email || email, 
              full_name: fullName.trim() || email.split('@')[0] 
            });
            await syncWithSupabase();
          }
          setSuccessMsg('Account created successfully! Check your email or sign in.');
        } else {
          updateProfile({ 
            email: email.trim(), 
            full_name: fullName.trim() || 'New User' 
          });
          addToast({
            type: 'success',
            title: 'Account Created',
            message: 'Welcome to FinTrack!',
          });
          navigate('/dashboard');
        }
      } else if (mode === 'forgot') {
        if (supabase && isCloudActive) {
          const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
          if (error) throw error;
        }
        setSuccessMsg('Password reset instructions have been sent to your email.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Authentication failed. Please try again.';
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinueAsDemo = () => {
    addToast({
      type: 'info',
      title: 'Demo Mode Activated',
      message: 'Logged in as Demo User with pre-populated Ethiopian records.',
    });
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#090d16] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Glow Orbs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-teal-500/10 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md space-y-6 relative z-10">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-2xl shadow-emerald-500/30 mb-2">
            <TrendingUp className="w-8 h-8 stroke-[2.5]" />
          </div>
          <div className="flex items-center justify-center gap-2">
            <h1 className="text-2xl font-black text-slate-100 tracking-tight">FinTrack</h1>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              ETB
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Ethiopian Financial Tracker & Budget Planner
          </p>
        </div>

        {/* Auth Box */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl space-y-6">
          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`py-2 rounded-lg text-xs font-bold transition-all ${
                mode === 'signin'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`py-2 rounded-lg text-xs font-bold transition-all ${
                mode === 'signup'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {mode === 'signup' && (
              <Input
                label="Full Name *"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Abebe Bikila"
                prefixElement={<User className="w-4 h-4 text-slate-400" />}
              />
            )}

            <Input
              label="Email Address *"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              prefixElement={<Mail className="w-4 h-4 text-slate-400" />}
            />

            {mode !== 'forgot' && (
              <div className="space-y-1">
                <Input
                  label="Password *"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  prefixElement={<Lock className="w-4 h-4 text-slate-400" />}
                />
                {mode === 'signin' && (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-[11px] text-emerald-400 hover:text-emerald-300 transition-colors"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              className="w-full py-3"
              isLoading={isLoading}
            >
              <span>
                {mode === 'signin'
                  ? 'Sign In to Dashboard'
                  : mode === 'signup'
                  ? 'Create Free Account'
                  : 'Send Reset Link'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-800 w-full" />
            <span className="bg-slate-900 px-3 text-[10px] uppercase font-bold text-slate-500 absolute">
              Quick Test
            </span>
          </div>

          {/* 1-Click Demo Bypass */}
          <Button
            type="button"
            variant="secondary"
            onClick={handleContinueAsDemo}
            className="w-full py-2.5 text-xs font-bold text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/10"
          >
            <Sparkles className="w-4 h-4" />
            <span>Continue as Demo Account</span>
          </Button>

          {/* Security Assurance */}
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Row-Level Security & Encrypted Supabase Auth</span>
          </div>
        </div>
      </div>
    </div>
  );
}
