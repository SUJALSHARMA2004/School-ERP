import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  CalendarCheck,
  Award,
  CreditCard,
  BookOpen,
  Bus,
  Library,
  Briefcase,
  Layers,
  Building,
  HeartPulse,
  Smile,
  ShieldAlert,
  Sparkles,
  BarChart3,
  Building2,
  FileText,
  DoorOpen,
  UserPlus,
  DollarSign,
  Bell,
  Calendar,
  LogOut,
  ChevronRight,
  ClipboardList,
  CheckCircle2
} from 'lucide-react';

const ALL_ROLES = [
  { key: 'super_admin', label: 'Super Admin' },
  { key: 'school_owner', label: 'School Owner' },
  { key: 'principal', label: 'Principal' },
  { key: 'vice_principal', label: 'Vice Principal' },
  { key: 'admin_staff', label: 'Admin Staff' },
  { key: 'admission_officer', label: 'Admission Officer' },
  { key: 'accountant', label: 'Accountant' },
  { key: 'hr_manager', label: 'HR Manager' },
  { key: 'teacher', label: 'Teacher' },
  { key: 'student', label: 'Student' },
  { key: 'parent', label: 'Parent / Guardian' },
  { key: 'exam_controller', label: 'Exam Controller' },
  { key: 'librarian', label: 'Librarian' },
  { key: 'transport_manager', label: 'Transport Manager' },
  { key: 'bus_driver', label: 'Bus Driver' },
  { key: 'hostel_warden', label: 'Hostel Warden' },
  { key: 'school_nurse', label: 'School Nurse' },
  { key: 'counselor', label: 'Counselor' },
  { key: 'receptionist', label: 'Receptionist' },
  { key: 'inventory_manager', label: 'Inventory Manager' },
  { key: 'it_admin', label: 'IT Administrator' }
];

export const Sidebar = ({ isOpen, setIsOpen }) => {
  const { user, switchRole, switchBranch, activeBranch, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // All 21 Modules and ERP sections visible on the left 20%
  const navSections = [
    {
      title: 'MASTER COMMAND',
      items: [
        { name: 'Master Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'School & Branches', path: '/schools', icon: Building2 },
        { name: 'Audit & Security Logs', path: '/audit-logs', icon: ShieldAlert },
      ]
    },
    {
      title: 'ACADEMIC & STUDENTS',
      items: [
        { name: 'Admissions Pipeline', path: '/admissions', icon: UserPlus, badge: 'New' },
        { name: 'Student 360° Directory', path: '/students', icon: GraduationCap },
        { name: 'Teacher & Faculty Directory', path: '/teachers', icon: Users },
        { name: 'Student Attendance', path: '/attendance', icon: CalendarCheck, badge: 'Live' },
        { name: 'Staff Daily Attendance', path: '/attendance/staff', icon: CheckCircle2 },
        { name: 'Examinations List', path: '/examinations', icon: Award },
        { name: 'CBSE Marks Entry', path: '/examinations/marks-entry', icon: ClipboardList, badge: '9-Pt' },
        { name: 'Report Card Generator', path: '/examinations/report-card', icon: FileText },
        { name: 'Class Timetable', path: '/timetable', icon: Calendar, badge: 'Matrix' },
        { name: 'Digital LMS & Homework', path: '/lms', icon: BookOpen },
        { name: 'Circulars & Notices', path: '/notices', icon: Bell, badge: 'Broadcast' },
      ]
    },
    {
      title: 'FINANCE & OPERATIONS',
      items: [
        { name: 'Fee Collection & Invoices', path: '/fees', icon: CreditCard, badge: 'UPI' },
        { name: 'Operating Expenses', path: '/finance/expenses', icon: DollarSign },
        { name: 'Staff Payroll & PF (12%)', path: '/payroll', icon: Briefcase, badge: 'EPF' },
        { name: 'Fleet & Bus Transport', path: '/transport', icon: Bus },
        { name: 'Library Barcode Catalog', path: '/library', icon: Library },
        { name: 'Stock & Inventory', path: '/inventory', icon: Layers },
      ]
    },
    {
      title: 'CAMPUS & WELLBEING',
      items: [
        { name: 'Hostel Rooms & Mess', path: '/hostel', icon: Building },
        { name: 'Medical & Infirmary', path: '/medical', icon: HeartPulse },
        { name: 'Student Counseling', path: '/counseling', icon: Smile },
        { name: 'Visitor Gate Pass', path: '/visitors', icon: DoorOpen },
      ]
    },
    {
      title: 'AI & ANALYTICS',
      items: [
        { name: 'AI Academic Assistant', path: '/ai-assistant', icon: Sparkles, badge: 'AI' },
        { name: 'CBSE OASIS Analytics', path: '/analytics', icon: BarChart3 },
      ]
    },
    {
      title: 'PORTALS',
      items: [
        { name: 'Student Portal', path: '/portal/student', icon: GraduationCap },
        { name: 'Parent Portal', path: '/portal/parent', icon: Users },
        { name: 'Teacher Portal', path: '/portal/teacher', icon: BookOpen },
      ]
    }
  ];

  const handleRoleChange = (e) => {
    switchRole(e.target.value);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 w-72 lg:w-[260px] xl:w-[280px] lg:flex-shrink-0 bg-slate-900/98 text-slate-200 border-r border-slate-800 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
        isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
      }`}
    >
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-800/80 bg-slate-950/60 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white font-black text-base shadow-lg shadow-brand-500/30 flex-shrink-0 ring-2 ring-white/10">
          CC
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-xs font-bold text-white truncate tracking-tight">
            {user?.schoolName || 'Career Convent High School Garhi'}
          </h2>
          <div className="flex items-center space-x-1.5 mt-0.5">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-3xs uppercase tracking-wider text-slate-400 font-semibold truncate">
              Affiliation # 2026/10293
            </span>
          </div>
        </div>
      </div>

      {/* Campus Branch Switcher */}
      <div className="px-3.5 py-2 bg-slate-950/40 border-b border-slate-800/80">
        <div className="flex items-center justify-between text-3xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
          <span>Campus Branch</span>
          <span className="text-emerald-400">Online</span>
        </div>
        <select
          value={activeBranch || ''}
          onChange={(e) => switchBranch(e.target.value)}
          className="w-full text-2xs font-medium bg-slate-900 border border-slate-700/80 rounded-lg px-2 py-1.5 text-slate-200 focus:outline-none focus:border-brand-500"
        >
          <option value="main">Main Campus (Garhi)</option>
          <option value="gurugram">City Branch Campus</option>
        </select>
      </div>

      {/* Role Persona Switcher (Allows testing all 21 roles) */}
      <div className="px-3.5 py-2 bg-brand-950/30 border-b border-slate-800/80">
        <div className="flex items-center justify-between mb-1">
          <span className="text-3xs uppercase tracking-wider text-brand-300 font-bold">
            Simulate Persona (21 Roles)
          </span>
          <span className="text-3xs bg-brand-500/20 text-brand-300 px-1 py-0.2 rounded font-mono font-semibold">
            {user?.role}
          </span>
        </div>
        <select
          value={user?.role || 'super_admin'}
          onChange={handleRoleChange}
          className="w-full text-2xs bg-slate-900 text-brand-200 border border-brand-500/30 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-500 font-medium"
        >
          {ALL_ROLES.map((r) => (
            <option key={r.key} value={r.key}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      {/* Navigation Scroll with All Options */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5 scrollbar-thin">
        {navSections.map((section, idx) => (
          <div key={idx} className="space-y-0.5">
            <h3 className="px-2.5 text-3xs font-bold uppercase tracking-wider text-slate-400/90 mb-1">
              {section.title}
            </h3>
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center justify-between px-2.5 py-2 text-xs font-medium rounded-xl transition-all duration-150 group ${
                    isActive
                      ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white shadow-md shadow-brand-500/20 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <div className="flex items-center min-w-0">
                    <Icon
                      className={`w-4 h-4 mr-2.5 flex-shrink-0 transition-colors ${
                        isActive
                          ? 'text-white'
                          : 'text-slate-400 group-hover:text-slate-200'
                      }`}
                    />
                    <span className="truncate text-xs">{item.name}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`text-3xs font-bold px-1.5 py-0.5 rounded-full ml-1.5 flex-shrink-0 ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : item.badge === 'New'
                          ? 'bg-blue-500/20 text-blue-300'
                          : item.badge === 'Live'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : item.badge === 'AI'
                          ? 'bg-purple-500/20 text-purple-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </div>

      {/* User Footer Profile & Quick Logout */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
        <div className="flex items-center space-x-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-brand-600/30 text-brand-300 border border-brand-500/40 flex items-center justify-center font-bold text-xs flex-shrink-0">
            {user?.firstName?.[0] || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-3xs text-slate-400 truncate capitalize font-mono">
              {user?.roleLabel || user?.role}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          title="Sign Out"
          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
