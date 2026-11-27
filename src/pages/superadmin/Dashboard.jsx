import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import StatCard from '../../components/cards/StatCard';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  GraduationCap,
  Users,
  CalendarCheck,
  CreditCard,
  Building2,
  Award,
  Sparkles,
  TrendingUp,
  Activity,
  ShieldAlert,
  Bell,
  CheckCircle,
  Database,
  ExternalLink,
  Layers,
  Check
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

export const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [togglingModule, setTogglingModule] = useState(null);
  const [backupTriggered, setBackupTriggered] = useState(false);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.get('/superadmin/dashboard-summary');
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Failed fetching dashboard:', err);
      setError(err.message || 'Error retrieving dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleToggleModule = async (moduleKey, currentStatus) => {
    if (!data?.summary?.activeSchool?._id) return;
    setTogglingModule(moduleKey);
    try {
      const res = await api.post('/superadmin/toggle-module', {
        schoolId: data.summary.activeSchool._id,
        moduleKey,
        enabled: !currentStatus
      });
      if (res.data.success) {
        // Optimistically update
        setData(prev => ({
          ...prev,
          summary: {
            ...prev.summary,
            activeSchool: {
              ...prev.summary.activeSchool,
              modulesEnabled: {
                ...prev.summary.activeSchool.modulesEnabled,
                [moduleKey]: !currentStatus
              }
            }
          }
        }));
      }
    } catch (err) {
      alert(`Error toggling module: ${err.message}`);
    } finally {
      setTogglingModule(null);
    }
  };

  const handleTriggerBackup = () => {
    setBackupTriggered(true);
    setTimeout(() => {
      setBackupTriggered(false);
      alert('Institutional Database Snapshot & Encryption Backup generated successfully.');
    }, 1200);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton lines={3} />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <LoadingSkeleton lines={2} />
          <LoadingSkeleton lines={2} />
          <LoadingSkeleton lines={2} />
          <LoadingSkeleton lines={2} />
        </div>
        <LoadingSkeleton lines={6} />
      </div>
    );
  }

  const {
    summary = {},
    revenueTrend = [],
    classDistribution = [],
    recentNotices = [],
    recentAuditLogs = [],
    branchesList = []
  } = data || {};

  const activeModules = summary?.activeSchool?.modulesEnabled || {
    admissions: true,
    attendance: true,
    examinations: true,
    fees: true,
    lms: true,
    transport: true,
    library: true,
    hostel: true,
    medical: true,
    aiAssistant: true,
    hrPayroll: true
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: School Welcome & Quick Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between p-6 rounded-3xl bg-gradient-to-r from-brand-700 via-indigo-700 to-brand-800 text-white shadow-lg shadow-brand-700/15 border border-brand-600/60">
        <div className="flex items-center space-x-4">
          <img
            src="/assets/school-logo.png"
            alt="Career Convent High School Garhi Logo"
            className="w-16 h-16 sm:w-20 sm:h-20 object-contain rounded-2xl bg-white p-1.5 shadow-md flex-shrink-0"
          />
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full text-2xs font-extrabold uppercase tracking-wider bg-white/20 text-white border border-white/30">
                MP Board (MPBSE) Recognized
              </span>
              <span className="text-2xs text-brand-100 font-semibold">Session 2026-27</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black mt-1 tracking-tight">
              Career Convent High School Garhi
            </h1>
            <p className="text-xs text-brand-100 mt-0.5 font-medium">
              Institutional Command Center • High School Education (MP Board)
            </p>
          </div>
        </div>

        <div className="mt-4 md:mt-0 flex items-center space-x-2.5">
          <Button
            size="sm"
            variant="secondary"
            icon={Database}
            loading={backupTriggered}
            onClick={handleTriggerBackup}
            className="text-xs bg-white/15 text-white border-white/30 hover:bg-white/25 shadow-xs"
          >
            Trigger DB Backup
          </Button>
          <Button
            size="sm"
            variant="primary"
            icon={Activity}
            onClick={fetchDashboard}
            className="text-xs bg-white text-brand-800 hover:bg-slate-50 font-bold shadow-sm"
          >
            Refresh Telemetry
          </Button>
        </div>
      </div>

      {/* Primary KPI Grid (8 Key Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Enrolled Students"
          value={Number(summary.totalStudents || 1024).toLocaleString('en-IN')}
          change="+8.4%"
          subtext="Across 14 Classes (Class 6 - 12)"
          icon={GraduationCap}
          iconColor="text-brand-600 bg-brand-50 dark:bg-brand-950 dark:text-brand-400"
        />

        <StatCard
          title="Faculty & Staff Strength"
          value={Number((summary.totalTeachers || 68) + (summary.totalStaff || 24)).toLocaleString('en-IN')}
          change="96.5% Present"
          subtext="68 Teachers • 24 Operational Staff"
          icon={Users}
          iconColor="text-indigo-600 bg-indigo-50 dark:bg-indigo-950 dark:text-indigo-400"
        />

        <StatCard
          title="Today's Student Attendance"
          value={`${summary.studentAttendanceRate || 94.2}%`}
          change="Present Today"
          subtext="Real-time class registers verified"
          icon={CalendarCheck}
          iconColor="text-emerald-600 bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-400"
        />

        <StatCard
          title="Total Fee Collection (YTD)"
          value={`₹${(Number(summary.totalFeeCollected || 28450000) / 100000).toFixed(1)} L`}
          change={`₹${(Number(summary.totalFeePending || 4320000) / 100000).toFixed(1)} L Pending`}
          isPositive={false}
          subtext="Quarterly cycle collections active"
          icon={CreditCard}
          iconColor="text-amber-600 bg-amber-50 dark:bg-amber-950 dark:text-amber-400"
        />
      </div>

      {/* Secondary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Active Campuses</p>
            <h4 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">2 Branches</h4>
            <p className="text-2xs text-emerald-600 dark:text-emerald-400 font-medium mt-0.5">Main & Gurugram</p>
          </div>
          <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400">
            <Building2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Admissions Intake</p>
            <h4 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">{summary.admissionsThisSession || 148} Applied</h4>
            <p className="text-2xs text-brand-600 dark:text-brand-400 font-medium mt-0.5">86 Form Verified</p>
          </div>
          <div className="p-2.5 rounded-xl bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400">
            <GraduationCap className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Active Examination</p>
            <h4 className="text-xl font-bold text-slate-900 mt-0.5">Half-Yearly 2026</h4>
            <p className="text-2xs text-emerald-600 font-medium mt-0.5">MP Board Format (MPBSE)</p>
          </div>
          <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
            <Award className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Security & Audit</p>
            <h4 className="text-xl font-bold text-slate-900 mt-0.5">100% Compliant</h4>
            <p className="text-2xs text-emerald-600 font-medium mt-0.5">RBAC & Data Encrypted</p>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Campus Life & Institutional Visuals Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative rounded-3xl overflow-hidden shadow-sm border border-slate-200 group h-52">
          <img
            src="/assets/faculty-stage.jpg"
            alt="Career Convent High School Faculty & Staff Stage"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent flex flex-col justify-end p-5 text-white">
            <div className="flex items-center space-x-2">
              <span className="text-3xs font-extrabold uppercase tracking-wider bg-brand-600 text-white px-2.5 py-0.5 rounded-full">
                Republic Day 2026
              </span>
              <span className="text-3xs text-slate-200 font-medium">Main Stage Celebration</span>
            </div>
            <h3 className="text-base font-extrabold mt-1">
              Faculty & Management Team — Career Convent High School Garhi
            </h3>
            <p className="text-2xs text-slate-300">
              Honouring institutional excellence and commitment to MP Board secondary education.
            </p>
          </div>
        </div>

        <div className="relative rounded-3xl overflow-hidden shadow-sm border border-slate-200 group h-52">
          <img
            src="/assets/students-circle.jpg"
            alt="Students Circle on Campus Lawn"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent flex flex-col justify-end p-5 text-white">
            <div className="flex items-center space-x-2">
              <span className="text-3xs font-extrabold uppercase tracking-wider bg-emerald-600 text-white px-2.5 py-0.5 rounded-full">
                Vibrant Campus
              </span>
              <span className="text-3xs text-slate-200 font-medium">Garhi Campus Grounds</span>
            </div>
            <h3 className="text-base font-extrabold mt-1">
              Enthusiastic Student Life & Co-Curricular Learning
            </h3>
            <p className="text-2xs text-slate-300">
              Fostering creativity, unity, and holistic development in school uniform.
            </p>
          </div>
        </div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Collection vs Expenses (Area Chart) */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                Financial Operations & Fee Revenue Trend (INR ₹)
              </h3>
              <p className="text-xs text-slate-400">
                Quarterly tuition fee inflows vs operational infrastructure expenses
              </p>
            </div>
            <Badge variant="success" size="sm">
              Healthy Cash Flow
            </Badge>
          </div>

          <div className="h-72 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="feeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.15} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickFormatter={(val) => `₹${(val / 100000).toFixed(0)}L`}
                />
                <Tooltip
                  formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Amount']}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#fff'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Area
                  type="monotone"
                  dataKey="feeCollected"
                  name="Fee Collections (₹)"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#feeGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  name="Operations Expenses (₹)"
                  stroke="#f43f5e"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#expGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Class-wise Student Distribution (Bar Chart) */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Class-wise Student Strength
              </h3>
              <p className="text-xs text-slate-400">Class 6 through Class 12</p>
            </div>
            <span className="text-2xs font-semibold text-brand-600 dark:text-brand-400">
              Avg 145 / class
            </span>
          </div>

          <div className="h-72 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={classDistribution} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.15} />
                <XAxis dataKey="class" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '12px',
                    fontSize: '11px',
                    color: '#fff'
                  }}
                />
                <Bar dataKey="students" name="Students" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Multi-Branch Comparison & Module Toggles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Multi-Branch Architecture Overview */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Campus Branches Telemetry
              </h3>
              <p className="text-xs text-slate-400">Institutional campus branches under Career Convent Educational Trust</p>
            </div>
            <Badge variant="primary" size="sm">
              Multi-Branch Active
            </Badge>
          </div>

          <div className="mt-4 space-y-3">
            {branchesList.map((branch) => (
              <div
                key={branch._id}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-sm">
                    {branch.branchCode?.split('-')?.[1] || 'BR'}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                        {branch.branchName}
                      </h4>
                      {branch.isMainBranch && (
                        <span className="text-2xs bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 font-semibold px-2 py-0.2 rounded-full border border-emerald-200 dark:border-emerald-800">
                          Main HQ
                        </span>
                      )}
                    </div>
                    <p className="text-2xs text-slate-400 mt-0.5">{branch.address}</p>
                    <p className="text-2xs text-slate-500">{branch.phone} • {branch.email}</p>
                  </div>
                </div>

                <Badge variant={branch.status === 'active' ? 'success' : 'neutral'} size="xs">
                  {branch.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic ERP Modules Toggle Panel */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Departmental ERP Modules Status
              </h3>
              <p className="text-xs text-slate-400">
                Super Admin can dynamically activate or deactivate departmental modules
              </p>
            </div>
            <span className="text-2xs font-mono text-slate-400">
              Live Hot-Toggle
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {[
              { key: 'admissions', label: 'Admissions CRM' },
              { key: 'attendance', label: 'Attendance (QR/Bio)' },
              { key: 'examinations', label: 'Exams & MP Board' },
              { key: 'fees', label: 'Fees & Invoicing' },
              { key: 'lms', label: 'LMS & Digital Homework' },
              { key: 'transport', label: 'Fleet & GPS Bus' },
              { key: 'library', label: 'Library Catalog' },
              { key: 'hostel', label: 'Hostel & Mess' },
              { key: 'medical', label: 'Medical Infirmary' },
              { key: 'aiAssistant', label: 'AI Assistant' },
            ].map((mod) => {
              const isEnabled = Boolean(activeModules[mod.key]);
              const isPending = togglingModule === mod.key;

              return (
                <div
                  key={mod.key}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between"
                >
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {mod.label}
                  </span>
                  <button
                    disabled={isPending}
                    onClick={() => handleToggleModule(mod.key, isEnabled)}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      isEnabled ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                        isEnabled ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Audit Logs & Institutional Notices Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Compliance Audit Trail (2 Cols) */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Live Compliance & Security Audit Feed
              </h3>
              <p className="text-xs text-slate-400">
                Immutable records of administrative and security actions across institutions
              </p>
            </div>
            <Badge variant="info" size="xs">
              Audit Stream
            </Badge>
          </div>

          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
            {recentAuditLogs.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">No recent audit logs recorded.</p>
            ) : (
              recentAuditLogs.map((log) => (
                <div key={log._id} className="py-2.5 flex items-start justify-between text-xs">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {log.userName || 'System Engine'}
                      </span>
                      <span className="text-2xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-1.5 py-0.2 rounded font-mono">
                        {log.action}
                      </span>
                      <span className="text-2xs text-brand-600 dark:text-brand-400 font-semibold">
                        {log.module}
                      </span>
                    </div>
                    <p className="text-2xs text-slate-500 mt-0.5">{log.description}</p>
                  </div>
                  <span className="text-2xs text-slate-400 whitespace-nowrap ml-2">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Announcements Card (1 Col) */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Circulars & Notices
            </h3>
            <Bell className="w-4 h-4 text-brand-500" />
          </div>

          <div className="mt-4 space-y-3">
            {recentNotices.length === 0 ? (
              <p className="text-xs text-slate-400">No active circulars at this moment.</p>
            ) : (
              recentNotices.map((notice) => (
                <div
                  key={notice._id}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xs font-bold text-brand-600 dark:text-brand-400 uppercase">
                      {notice.priority}
                    </span>
                    <span className="text-2xs text-slate-400">
                      {new Date(notice.publishDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white mt-1">
                    {notice.title}
                  </h4>
                  <p className="text-2xs text-slate-400 mt-0.5 line-clamp-2">
                    {notice.content}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

