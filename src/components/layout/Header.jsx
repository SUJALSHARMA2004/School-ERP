import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  LogOut,
  Calendar,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  GraduationCap
} from 'lucide-react';

export const Header = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [showNotifications, setShowNotifications] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Dynamic breadcrumbs derived from location.pathname
  const pathSegments = location.pathname.split('/').filter(Boolean);
  const formatSegment = (s) => {
    return s
      .split('-')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  const notifications = [
    { id: 1, title: 'MP Board High School Form Verification Pending for Class 10-A', time: '10m ago', unread: true },
    { id: 2, title: 'Quarterly Tuition Fees: 42 invoices settled today', time: '1h ago', unread: true },
    { id: 3, title: 'Faculty Attendance: 96.5% daily check-in verified', time: '3h ago', unread: false }
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 text-slate-800 transition-colors shadow-2xs">
      <div className="px-4 sm:px-6 py-2.5 flex items-center justify-between">
        {/* Left: Responsive Hamburger Menu & Breadcrumbs */}
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none transition-colors border border-slate-200"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Breadcrumbs Path */}
          <div className="hidden sm:flex items-center space-x-1.5 text-xs text-slate-500 truncate">
            <Link to="/dashboard" className="hover:text-brand-700 font-bold text-slate-700">
              ERP
            </Link>
            {pathSegments.map((segment, idx) => (
              <React.Fragment key={idx}>
                <ChevronRight className="w-3 h-3 text-slate-400 flex-shrink-0" />
                <span className={idx === pathSegments.length - 1 ? 'text-brand-700 font-bold capitalize truncate' : 'hover:text-slate-700 capitalize truncate'}>
                  {formatSegment(segment)}
                </span>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Center: Global Search Bar */}
        <div className="hidden md:block w-72 mx-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search students, staff, fees, circulars..."
              className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-800 pl-9 pr-4 py-1.5 rounded-xl placeholder-slate-400 focus:bg-white focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600 transition-all font-medium"
            />
          </div>
        </div>

        {/* Right: Academic Session, Notifications & Profile */}
        <div className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
          {/* Academic Session Pill */}
          <div className="hidden lg:flex items-center space-x-1.5 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-800 text-2xs font-bold shadow-2xs">
            <Calendar className="w-3.5 h-3.5 text-brand-600" />
            <span>Session 2026-27</span>
          </div>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors border border-slate-200/80"
              aria-label="View notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white animate-pulse"></span>
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    School Circulars & Alerts
                  </h4>
                  <span className="text-3xs bg-brand-50 text-brand-700 border border-brand-200 font-bold px-2 py-0.5 rounded-full">
                    2 New
                  </span>
                </div>
                <div className="divide-y divide-slate-100 mt-2">
                  {notifications.map((n) => (
                    <div key={n.id} className="py-2.5">
                      <p className="text-xs font-semibold text-slate-800">
                        {n.title}
                      </p>
                      <span className="text-3xs text-slate-400 mt-0.5 block">{n.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Pill */}
          <div className="flex items-center space-x-2 pl-2 border-l border-slate-200">
            <div className="w-7 h-7 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold text-xs ring-2 ring-brand-100 shadow-2xs">
              {user?.firstName?.[0] || 'A'}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-slate-900 leading-none">
                {user?.firstName}
              </p>
              <p className="text-3xs text-brand-600 capitalize mt-0.5 font-mono font-semibold">
                {user?.roleLabel || user?.role}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
