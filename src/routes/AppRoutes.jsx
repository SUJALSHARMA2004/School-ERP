import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRoleDefaultPath, ROUTE_PERMISSIONS } from '../utils/roles';
import AdminLayout from '../layouts/AdminLayout';
import Login from '../pages/auth/Login';
import Dashboard from '../pages/superadmin/Dashboard';
import SchoolsManagement from '../pages/superadmin/SchoolsManagement';
import AuditLogs from '../pages/superadmin/AuditLogs';

// Phase 2 Views
import StudentDirectory from '../pages/student/StudentDirectory';
import StudentProfile360 from '../pages/student/StudentProfile360';
import TeacherDirectory from '../pages/teacher/TeacherDirectory';
import ParentDashboard from '../pages/parent/ParentDashboard';
import StudentDashboard from '../pages/studentportal/StudentDashboard';
import TeacherDashboard from '../pages/teacherportal/TeacherDashboard';

// Phase 3 Views
import StudentAttendance from '../pages/attendance/StudentAttendance';
import StaffAttendance from '../pages/attendance/StaffAttendance';
import ExamList from '../pages/examination/ExamList';
import MarksEntry from '../pages/examination/MarksEntry';
import ReportCardGenerator from '../pages/examination/ReportCardGenerator';

// Phase 4 Views
import AdmissionsPipeline from '../pages/admissions/AdmissionsPipeline';
import FeeCollection from '../pages/fees/FeeCollection';
import ExpensesAndAccounts from '../pages/finance/ExpensesAndAccounts';
import PayrollManagement from '../pages/hr/PayrollManagement';

// Phase 5 Views
import TimetableScheduler from '../pages/academics/TimetableScheduler';
import DigitalLMS from '../pages/lms/DigitalLMS';
import CircularsAndNotices from '../pages/communication/CircularsAndNotices';

// Phase 6 Views
import TransportManagement from '../pages/operations/TransportManagement';
import LibraryManagement from '../pages/operations/LibraryManagement';
import InventoryManagement from '../pages/operations/InventoryManagement';
import HostelManagement from '../pages/operations/HostelManagement';
import MedicalInfirmary from '../pages/operations/MedicalInfirmary';
import VisitorGatePass from '../pages/operations/VisitorGatePass';

// Phase 7 Views
import AiAcademicAssistant from '../pages/ai/AiAcademicAssistant';
import InstitutionalAnalytics from '../pages/analytics/InstitutionalAnalytics';
import StudentCounseling from '../pages/counseling/StudentCounseling';

import ModulePlaceholder from '../pages/common/ModulePlaceholder';
import {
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
  DoorOpen,
  Sparkles,
  BarChart3
} from 'lucide-react';

const ProtectedRoute = ({ children }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-700 text-sm font-semibold">
        <div className="flex items-center space-x-2 bg-white px-5 py-3 rounded-2xl shadow-sm border border-slate-200">
          <svg className="animate-spin h-5 w-5 text-brand-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-slate-800 font-bold">Authenticating Session Context...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Route-level RBAC Guard
const RoleGuard = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  if (!user) return children;

  const userRole = user.role;
  if (userRole === 'super_admin' || userRole === 'school_owner') {
    return children;
  }

  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return <Navigate to={getRoleDefaultPath(userRole)} replace />;
  }

  return children;
};

// Dynamic index redirection based on authenticated persona
const RoleDefaultRedirect = () => {
  const { user } = useAuth();
  return <Navigate to={getRoleDefaultPath(user?.role)} replace />;
};

export const AppRoutes = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<RoleDefaultRedirect />} />
        <Route path="dashboard" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/dashboard']}>
            <Dashboard />
          </RoleGuard>
        } />
        <Route path="schools" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/schools']}>
            <SchoolsManagement />
          </RoleGuard>
        } />
        <Route path="audit-logs" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/audit-logs']}>
            <AuditLogs />
          </RoleGuard>
        } />

        {/* Phase 2: Live Modules */}
        <Route path="students" element={<StudentDirectory />} />
        <Route path="students/:id/360" element={<StudentProfile360 />} />
        <Route path="teachers" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/teachers']}>
            <TeacherDirectory />
          </RoleGuard>
        } />

        {/* Dedicated Portals */}
        <Route path="portal/parent" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/portal/parent']}>
            <ParentDashboard />
          </RoleGuard>
        } />
        <Route path="portal/student" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/portal/student']}>
            <StudentDashboard />
          </RoleGuard>
        } />
        <Route path="portal/teacher" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/portal/teacher']}>
            <TeacherDashboard />
          </RoleGuard>
        } />

        {/* Phase 3: Attendance Engine */}
        <Route path="attendance" element={<StudentAttendance />} />
        <Route path="attendance/staff" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/attendance/staff']}>
            <StaffAttendance />
          </RoleGuard>
        } />

        {/* Phase 3: Examinations & MP Board (MPBSE) Report Cards */}
        <Route path="examinations" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/examinations']}>
            <ExamList />
          </RoleGuard>
        } />
        <Route path="examinations/marks-entry" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/examinations/marks-entry']}>
            <MarksEntry />
          </RoleGuard>
        } />
        <Route path="examinations/report-card" element={<ReportCardGenerator />} />

        {/* Phase 4: Admissions, Fees & Finance, HR & Payroll */}
        <Route path="admissions" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/admissions']}>
            <AdmissionsPipeline />
          </RoleGuard>
        } />
        <Route path="fees" element={<FeeCollection />} />
        <Route path="finance/expenses" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/finance/expenses']}>
            <ExpensesAndAccounts />
          </RoleGuard>
        } />
        <Route path="payroll" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/payroll']}>
            <PayrollManagement />
          </RoleGuard>
        } />

        {/* Phase 5: Timetable, Digital LMS, Circulars */}
        <Route path="timetable" element={<TimetableScheduler />} />
        <Route path="lms" element={<DigitalLMS />} />
        <Route path="notices" element={<CircularsAndNotices />} />

        {/* Phase 6: Campus Operations */}
        <Route path="transport" element={<TransportManagement />} />
        <Route path="library" element={<LibraryManagement />} />
        <Route path="inventory" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/inventory']}>
            <InventoryManagement />
          </RoleGuard>
        } />
        <Route path="hostel" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/hostel']}>
            <HostelManagement />
          </RoleGuard>
        } />
        <Route path="medical" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/medical']}>
            <MedicalInfirmary />
          </RoleGuard>
        } />
        <Route path="visitors" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/visitors']}>
            <VisitorGatePass />
          </RoleGuard>
        } />

        {/* Phase 7: AI Cognitive Engine, Analytics & Wellbeing */}
        <Route path="counseling" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/counseling']}>
            <StudentCounseling />
          </RoleGuard>
        } />
        <Route path="ai-assistant" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/ai-assistant']}>
            <AiAcademicAssistant />
          </RoleGuard>
        } />
        <Route path="analytics" element={
          <RoleGuard allowedRoles={ROUTE_PERMISSIONS['/analytics']}>
            <InstitutionalAnalytics />
          </RoleGuard>
        } />
      </Route>

      <Route path="*" element={<RoleDefaultRedirect />} />
    </Routes>
  );
};

export default AppRoutes;
