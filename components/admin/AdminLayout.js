import React from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import { useAdminAuth } from '../../context/AdminAuthContext';

const AdminLayout = () => {
  const { admin, logout } = useAdminAuth();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  const handleLogout = () => {
    logout();
    window.location.href = '/admin/login';
  };

  return (
    <div className="app-shell min-h-screen">
      <header className="sticky top-0 z-40 px-2 py-3 md:py-4">
        <div className="">
          <div className="glass-panel panel-xl px-4 py-3 md:px-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3 md:gap-4">
                <button
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  className="lg:hidden shrink-0 rounded-full border border-[rgba(23,21,19,0.08)] bg-white/80 p-2.5 text-stone-900 transition-all hover:bg-white hover:shadow-[0_4px_12px_rgba(23,21,19,0.12)]"
                  aria-label="Toggle sidebar"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {isSidebarOpen ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    )}
                  </svg>
                </button>

                <div className="flex min-w-0 items-center gap-3">
                  <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-2xl bg-stone-950 shadow-[0_20px_40px_rgba(23,21,19,0.18)] md:h-12 md:w-12">
                    <img 
                      src="/logo/white_64x64.png" 
                      alt="Perseus Logo" 
                      className="h-full w-full object-contain p-1.5"
                    />
                  </div>
                  <div className="hidden min-w-0 leading-none sm:block">
                    <h1 className="display-font truncate text-2xl font-bold text-stone-950 md:text-[2rem]">
                      Perseus
                    </h1>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-stone-500">
                      Admin Panel
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-2 rounded-full border border-[rgba(23,21,19,0.08)] bg-white/80 px-4 py-2">
                  <svg className="w-4 h-4 text-stone-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span className="text-sm text-stone-900 font-semibold">{admin?.login}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-full border border-[rgba(23,21,19,0.08)] bg-stone-950 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(24,19,14,0.08)] transition-all hover:bg-stone-800 hover:shadow-[0_12px_28px_rgba(23,21,19,0.16)]"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  <span className="hidden md:inline">Выйти</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        <AdminSidebar 
          isOpen={isSidebarOpen} 
          onClose={() => setIsSidebarOpen(false)}
        />

        <main className="flex-1 p-4 md:p-6 min-h-[calc(100vh-100px)]">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
