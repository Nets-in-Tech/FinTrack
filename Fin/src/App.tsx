import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { AuthProvider } from './context/AuthContext';
import { UIProvider } from './context/UIContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { QuickAddModal } from './components/layout/QuickAddModal';
import { ToastContainer } from './components/ui/ToastContainer';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { DashboardPage } from './pages/DashboardPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { BudgetsPage } from './pages/BudgetsPage';
import { SavingsPage } from './pages/SavingsPage';
import { SettingsPage } from './pages/SettingsPage';
import { AuthPage } from './pages/AuthPage';

export function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <UIProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Auth Routes */}
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/login" element={<Navigate to="/auth" replace />} />
                <Route path="/signup" element={<Navigate to="/auth" replace />} />

                {/* Protected App Routes */}
                <Route
                  path="/*"
                  element={
                    <ProtectedRoute>
                      <div className="flex min-h-screen bg-[#090d16] text-slate-100 font-sans antialiased selection:bg-emerald-500/30 selection:text-emerald-300">
                        {/* Desktop Glassmorphic Sidebar */}
                        <Sidebar />

                        {/* Main App Window */}
                        <div className="flex-1 flex flex-col min-w-0">
                          <Header />

                          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
                            <Routes>
                              <Route path="/" element={<Navigate to="/dashboard" replace />} />
                              <Route path="/home" element={<Navigate to="/dashboard" replace />} />
                              <Route path="/dashboard" element={<DashboardPage />} />
                              <Route path="/dashboard/transactions" element={<TransactionsPage />} />
                              <Route path="/dashboard/budgets" element={<BudgetsPage />} />
                              <Route path="/dashboard/savings" element={<SavingsPage />} />
                              <Route path="/dashboard/settings" element={<SettingsPage />} />
                              <Route path="*" element={<Navigate to="/dashboard" replace />} />
                            </Routes>
                          </main>
                        </div>

                        {/* Global Floating Action Button & Quick Add Modal */}
                        <QuickAddModal />

                        {/* Global Toast Notification System */}
                        <ToastContainer />
                      </div>
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </BrowserRouter>
          </UIProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
