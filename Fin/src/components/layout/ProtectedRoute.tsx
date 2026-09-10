import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { TrendingUp, Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#090d16] flex flex-col items-center justify-center p-4 relative">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none" />
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white shadow-2xl shadow-emerald-500/30 mb-4 animate-bounce">
          <TrendingUp className="w-8 h-8 stroke-[2.5]" />
        </div>
        <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
          <span>Authenticating FinTrack session...</span>
        </div>
        <p className="text-xs text-slate-500 mt-1">Connecting to Supabase cloud security</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  return <>{children}</>;
}
