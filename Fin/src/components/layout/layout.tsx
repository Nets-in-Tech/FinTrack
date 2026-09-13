import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Outlet } from "react-router-dom";
import { ProtectedRoute } from './ProtectedRoute';
import { useUI } from '../../context/UIContext';
import { QuickAddModal } from './QuickAddModal';
import { ToastContainer } from '../ui/ToastContainer';
import { AddModal } from "../transactions/AddModal";

export function Layout() {
    const { isQuickAddOpen } = useUI();
 return (
    <ProtectedRoute>
    <div className="flex min-h-screen bg-[#090d16] text-slate-100 font-sans antialiased selection:bg-emerald-500/30 selection:text-emerald-300">
        {/* Desktop Glassmorphic Sidebar */}
        <Sidebar />

        {/* Main App Window */}
        <div className="flex-1 flex flex-col min-w-0">
            <Header />

            <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
                <Outlet />
            </main>
        </div>
        {/* Global Floating Action Button & Quick Add Modal */}
        <QuickAddModal />
        
        {isQuickAddOpen && <AddModal />}

        {/* Global Toast Notification System */}
        <ToastContainer />
    </div>
    </ProtectedRoute>
 )
}