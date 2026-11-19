import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Header from '../components/layout/Header';

export const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen w-screen bg-slate-50 text-slate-800 overflow-hidden font-sans antialiased">
      {/* Left Sidebar (20% width docked on desktop, slide-over drawer on mobile/tablet) */}
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      {/* Mobile Backdrop Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Right Main Content Area (~80% workspace on desktop, full width on mobile) */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-slate-50">
        {/* Top Header with Breadcrumbs, Global Search, Notifications & Profile */}
        <Header onMenuClick={() => setSidebarOpen(true)} />

        {/* Dynamic Page Workspace where pages seamlessly change */}
        <main className="flex-1 overflow-y-auto px-3 sm:px-6 lg:px-8 py-5 bg-slate-50/70">
          <div className="w-full mx-auto pb-12 transition-all duration-200">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
