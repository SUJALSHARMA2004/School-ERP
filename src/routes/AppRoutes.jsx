import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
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

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white text-sm font-semibold">
        <div className="flex items-center space-x-2">
          <svg className="animate-spin h-5 w-5 text-brand-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span>Authenticating Session Context...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role) && user.role !== 'super_admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export const AppRoutes = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
      />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="schools" element={<SchoolsManagement />} />
        <Route path="audit-logs" element={<AuditLogs />} />

        {/* Phase 2: Live Modules */}
        <Route path="students" element={<StudentDirectory />} />
        <Route path="students/:id/360" element={<StudentProfile360 />} />
        <Route path="teachers" element={<TeacherDirectory />} />

        {/* Phase 2: Dedicated Portals */}
        <Route path="portal/parent" element={<ParentDashboard />} />
        <Route path="portal/student" element={<StudentDashboard />} />
        <Route path="portal/teacher" element={<TeacherDashboard />} />

        {/* Phase 3: Attendance Engine */}
        <Route path="attendance" element={<StudentAttendance />} />
        <Route path="attendance/staff" element={<StaffAttendance />} />

        {/* Phase 3: Examinations & CBSE CCE Report Cards */}
        <Route path="examinations" element={<ExamList />} />
        <Route path="examinations/marks-entry" element={<MarksEntry />} />
        <Route path="examinations/report-card" element={<ReportCardGenerator />} />

        {/* Phase 4: Admissions, Fees & Finance, HR & Payroll */}
        <Route path="admissions" element={<AdmissionsPipeline />} />
        <Route path="fees" element={<FeeCollection />} />
        <Route path="finance/expenses" element={<ExpensesAndAccounts />} />
        <Route path="payroll" element={<PayrollManagement />} />

        {/* Phase 5: Timetable, Digital LMS, Circulars */}
        <Route path="timetable" element={<TimetableScheduler />} />
        <Route path="lms" element={<DigitalLMS />} />
        <Route path="notices" element={<CircularsAndNotices />} />

        {/* Phase 6: Campus Operations */}
        <Route path="transport" element={<TransportManagement />} />
        <Route path="library" element={<LibraryManagement />} />
        <Route path="inventory" element={<InventoryManagement />} />
        <Route path="hostel" element={<HostelManagement />} />
        <Route path="medical" element={<MedicalInfirmary />} />
        <Route path="visitors" element={<VisitorGatePass />} />

        {/* Phase 7 / Upcoming Modules */}
        <Route
          path="counseling"
          element={
            <ModulePlaceholder
              title="Confidential Student Counseling & Wellbeing"
              department="COUNSELING DEPT"
              description="Confidential counseling appointment bookings, behavioral observations, and secure follow-up logs"
              icon={Smile}
              features={[
                { name: 'Counseling Appointment Scheduling', desc: 'Student and teacher referral booking with confidential time slots.' },
                { name: 'Restricted Progress Notes', desc: 'Private counselor logs protected by strict role-based access control.' },
                { name: 'Wellbeing & Mental Health Programs', desc: 'Workshops, career guidance, and anti-bullying awareness records.' }
              ]}
            />
          }
        />

        <Route
          path="ai-assistant"
          element={
            <ModulePlaceholder
              title="AI Academic & Administrative Intelligence"
              department="AI COGNITIVE ENGINE"
              description="AI Student Performance Assistant, Report Card Remarks Generator, Question Paper Creator & Circular Drafter"
              icon={Sparkles}
              features={[
                { name: 'AI Report Card Remark Generator', desc: 'Generates constructive, personalized CBSE student remarks based on marks.' },
                { name: 'AI Question Paper Generator', desc: 'Creates balanced CBSE test papers with bloom taxonomy and answer keys.' },
                { name: 'AI Academic Deficit Diagnostic', desc: 'Analyzes student test weaknesses and generates remedial study recommendations.' }
              ]}
            />
          }
        />

        <Route
          path="analytics"
          element={
            <ModulePlaceholder
              title="Institutional Analytics & CBSE Compliance Reports"
              department="EXECUTIVE BOARD"
              description="Class-wise performance analytics, attendance trends, financial health, and exportable PDF/Excel reports"
              icon={BarChart3}
              features={[
                { name: 'Academic Performance Analytics', desc: 'Subject averages, top-quartile students, and pass percentage charts.' },
                { name: 'Fee Collection & Dues Telemetry', desc: 'Monthly cash-flow projection and aging of accounts receivable.' },
                { name: 'Institutional Compliance Exports', desc: 'Automated generation of CBSE OASIS, LOC, and government reports.' }
              ]}
            />
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;
