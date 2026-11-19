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
  CheckCircle2,
  X,
  School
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

  // All Institutional Modules and ERP sections displayed on the left 20%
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
      className={`fixed inset-y-0 left-0 z-40 w-72 lg:w-[260px] xl:w-[280px] lg:min-w-[250px] lg:flex-shrink-0 bg-white text-slate-700 border-r border-slate-200/90 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 shadow-sm ${
        isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
      }`}
    >
      {/* Brand & School Crest Header */}
      <div className="p-3.5 border-b border-slate-200/80 bg-slate-50/70 flex items-center justify-between">
        <div className="flex items-center space-x-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-700 via-indigo-600 to-brand-800 flex items-center justify-center text-white font-black text-sm shadow-md shadow-brand-700/20 flex-shrink-0 ring-2 ring-white">
            CC
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xs font-bold text-slate-900 truncate tracking-tight">
              {user?.schoolName || 'Career Convent High School'}
            </h2>
            <div className="flex items-center space-x-1.5 mt-0.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span className="text-3xs uppercase tracking-wider text-slate-500 font-semibold truncate">
                Garhi • MP # 2026/10293
              </span>
            </div>
          </div>
        </div>

        {/* Mobile Close Button */}
        <button
          onClick={() => setIsOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
          aria-label="Close menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Campus Branch Switcher */}
      <div className="px-3.5 py-2 bg-slate-50/50 border-b border-slate-100">
        <div className="flex items-center justify-between text-3xs font-bold uppercase tracking-wider text-slate-400 mb-1">
          <span>Active Branch</span>
          <span className="text-emerald-600 font-semibold">Online</span>
        </div>
        <select
          value={activeBranch || 'main'}
          onChange={(e) => switchBranch(e.target.value)}
          className="w-full text-2xs font-semibold bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-brand-600 shadow-2xs"
        >
          <option value="main">Main Campus (Garhi)</option>
          <option value="gurugram">City Branch Campus</option>
        </select>
      </div>

      {/* 21-Role Simulation Switcher */}
      <div className="px-3.5 py-2 bg-brand-50/40 border-b border-slate-100">
        <div className="flex items-center justify-between mb-1">
          <span className="text-3xs uppercase tracking-wider text-brand-800 font-bold">
            Simulate Persona (21 Roles)
          </span>
          <span className="text-3xs bg-brand-100 text-brand-800 px-1.5 py-0.2 rounded font-mono font-bold">
            {user?.role}
          </span>
        </div>
        <select
          value={user?.role || 'super_admin'}
          onChange={handleRoleChange}
          className="w-full text-2xs bg-white text-slate-800 border border-brand-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-600 font-semibold shadow-2xs"
        >
          {ALL_ROLES.map((r) => (
            <option key={r.key} value={r.key}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      {/* Navigation Scroll: Displays All ERP Options Cleanly */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4 scrollbar-thin">
        {navSections.map((section, idx) => (
          <div key={idx} className="space-y-0.5">
            <h3 className="px-2.5 text-3xs font-extrabold uppercase tracking-wider text-slate-400 mb-1">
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
                      ? 'bg-brand-600 text-white shadow-sm shadow-brand-600/25 font-semibold'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center min-w-0">
                    <Icon
                      className={`w-4 h-4 mr-2.5 flex-shrink-0 transition-colors ${
                        isActive
                          ? 'text-white'
                          : 'text-slate-400 group-hover:text-brand-600'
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
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : item.badge === 'Live'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : item.badge === 'AI'
                          ? 'bg-purple-50 text-purple-700 border border-purple-200'
                          : 'bg-slate-100 text-slate-600'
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

      {/* User Footer Profile & Quick Sign Out */}
      <div className="p-3 border-t border-slate-200/90 bg-slate-50/80 flex items-center justify-between">
        <div className="flex items-center space-x-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 border border-brand-200 flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-2xs">
            {user?.firstName?.[0] || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-800 truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-3xs text-slate-500 truncate capitalize font-mono">
              {user?.roleLabel || user?.role}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          title="Sign Out of ERP"
          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
