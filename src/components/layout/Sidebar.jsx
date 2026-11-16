import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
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
  Settings,
  Building2,
  FileText,
  DoorOpen,
  ChevronDown,
  UserPlus,
  DollarSign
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
  const { user, switchRole, switchBranch, activeBranch } = useAuth();
  const location = useLocation();

  // Navigation Links organized by role permissions
  const navSections = [
    {
      title: 'CORE ERP',
      roles: ['super_admin', 'school_owner', 'principal', 'vice_principal', 'admin_staff', 'it_admin'],
      items: [
        { name: 'Master Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'School & Branches', path: '/schools', icon: Building2 },
        { name: 'Audit & Security Logs', path: '/audit-logs', icon: ShieldAlert },
      ]
    },
    {
      title: 'ACADEMIC & STUDENTS',
      roles: ['super_admin', 'school_owner', 'principal', 'vice_principal', 'teacher', 'admin_staff', 'admission_officer'],
      items: [
        { name: 'Admissions Pipeline', path: '/admissions', icon: UserPlus },
        { name: 'Student 360° Directory', path: '/students', icon: GraduationCap },
        { name: 'Teacher & Staff Directory', path: '/teachers', icon: Users },
        { name: 'Attendance System', path: '/attendance', icon: CalendarCheck },
        { name: 'Examinations & Grading', path: '/examinations', icon: Award },
        { name: 'Class Timetable', path: '/timetable', icon: CalendarCheck },
        { name: 'Digital LMS & Homework', path: '/lms', icon: BookOpen },
      ]
    },
    {
      title: 'FINANCE & OPERATIONS',
      roles: ['super_admin', 'school_owner', 'accountant', 'hr_manager', 'inventory_manager', 'transport_manager'],
      items: [
        { name: 'Fee Collection & Dues', path: '/fees', icon: CreditCard },
        { name: 'Operating Expenses', path: '/finance/expenses', icon: DollarSign },
        { name: 'HR & Staff Payroll', path: '/payroll', icon: Briefcase },
        { name: 'Fleet & Transport', path: '/transport', icon: Bus },
        { name: 'Library Circulation', path: '/library', icon: Library },
        { name: 'Stock & Inventory', path: '/inventory', icon: Layers },
      ]
    },
    {
      title: 'CAMPUS & WELLBEING',
      roles: ['super_admin', 'school_owner', 'hostel_warden', 'school_nurse', 'counselor', 'receptionist'],
      items: [
        { name: 'Hostel & Mess', path: '/hostel', icon: Building },
        { name: 'Medical & Infirmary', path: '/medical', icon: HeartPulse },
        { name: 'Student Counseling', path: '/counseling', icon: Smile },
        { name: 'Visitor & Gate Pass', path: '/visitors', icon: DoorOpen },
      ]
    },
    {
      title: 'AI & INTELLIGENCE',
      roles: ['super_admin', 'school_owner', 'principal', 'teacher'],
      items: [
        { name: 'AI Academic Assistant', path: '/ai-assistant', icon: Sparkles },
        { name: 'Analytics & CBSE Reports', path: '/analytics', icon: BarChart3 },
      ]
    },
    {
      title: 'PORTALS',
      roles: ['student', 'parent', 'teacher'],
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

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-200 border-r border-slate-800 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-800 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-brand-500/30">
          DP
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-sm font-semibold text-white truncate">
            {user?.schoolName || 'Delhi Public Int. School'}
          </h2>
          <div className="flex items-center space-x-1.5 mt-0.5">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="text-2xs uppercase tracking-wider text-slate-400 font-medium">
              CBSE Affiliated
            </span>
          </div>
        </div>
      </div>

      {/* Campus Branch Switcher */}
      <div className="px-4 py-3 bg-slate-850/80 border-b border-slate-800/80">
        <label className="text-2xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
          Active Campus Branch
        </label>
        <select
          value={activeBranch || ''}
          onChange={(e) => switchBranch(e.target.value)}
          className="w-full text-xs font-medium bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-brand-500"
        >
          <option value="main">Main Campus (Sec-14, Delhi)</option>
          <option value="gurugram">South City Campus (Gurugram)</option>
        </select>
      </div>

      {/* Role Persona Switcher (Allows testing all 21 roles) */}
      <div className="px-4 py-2.5 bg-brand-950/40 border-b border-slate-800">
        <div className="flex items-center justify-between mb-1">
          <span className="text-2xs uppercase tracking-wider text-brand-300 font-bold">
            Simulate Persona (21 Roles)
          </span>
          <span className="text-2xs bg-brand-500/20 text-brand-300 px-1.5 py-0.2 rounded font-mono">
            {user?.role}
          </span>
        </div>
        <select
          value={user?.role || 'super_admin'}
          onChange={handleRoleChange}
          className="w-full text-xs bg-slate-900 text-brand-200 border border-brand-500/40 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-500 font-medium"
        >
          {ALL_ROLES.map((r) => (
            <option key={r.key} value={r.key}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      {/* Navigation Scroll */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navSections.map((section, idx) => {
          // Check role visibility
          const isAllowed =
            user?.role === 'super_admin' ||
            section.roles.includes(user?.role);

          if (!isAllowed) return null;

          return (
            <div key={idx} className="space-y-1">
              <h3 className="px-3 text-2xs font-semibold uppercase tracking-wider text-slate-400">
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
                    className={`flex items-center px-3 py-2 text-xs font-medium rounded-xl transition-colors duration-150 group ${
                      isActive
                        ? 'bg-brand-600 text-white shadow-sm shadow-brand-500/30'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 mr-3 transition-colors ${
                        isActive
                          ? 'text-white'
                          : 'text-slate-400 group-hover:text-slate-200'
                      }`}
                    />
                    <span className="truncate">{item.name}</span>
                  </NavLink>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* User Footer Profile */}
      <div className="p-3 border-t border-slate-800 bg-slate-900/90 flex items-center space-x-3">
        <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center font-bold text-slate-200 text-xs">
          {user?.firstName?.[0] || 'U'}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-white truncate">
            {user?.firstName} {user?.lastName}
          </p>
          <p className="text-2xs text-slate-400 truncate">
            {user?.roleLabel || user?.role}
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

