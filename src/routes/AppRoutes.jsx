import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AdminLayout from '../layouts/AdminLayout';
import Login from '../pages/auth/Login';
import Dashboard from '../pages/superadmin/Dashboard';
import SchoolsManagement from '../pages/superadmin/SchoolsManagement';
import AuditLogs from '../pages/superadmin/AuditLogs';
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

// Protected Route Wrapper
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
  const { isAuthenticated, user } = useAuth();

  return (
    <Routes>
      {/* Public Login Route */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
      />

      {/* Protected ERP Application Routes */}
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

        {/* Academic & Operations Modules */}
        <Route
          path="students"
          element={
            <ModulePlaceholder
              title="Student 360° Management & Digital Profiles"
              department="ACADEMIC DEPT"
              description="Comprehensive student records, Aadhar verification, admission timeline, academic history, documents & bonafide certificates"
              icon={GraduationCap}
              features={[
                { name: '360° Digital Student Profile', desc: 'Chronological timeline, parent bio, blood group, emergency contact, previous school.' },
                { name: 'Document Vault & Verification', desc: 'Birth certificates, transfer certificates, character certificates with status tracking.' },
                { name: 'Academic Results & History', desc: 'Term-wise marks, CBSE CCE grades, attendance percentage, remarks archive.' }
              ]}
            />
          }
        />

        <Route
          path="teachers"
          element={
            <ModulePlaceholder
              title="Teacher & Faculty Workload Management"
              department="HR & ACADEMIC"
              description="Employee profiles, qualification verification, teaching workloads, timetable allocations, and lesson tracking"
              icon={Users}
              features={[
                { name: 'Employee Digital Profiles', desc: 'Resume, certificates, PAN/Aadhar, qualification & subject specializations.' },
                { name: 'Workload & Timetable Planner', desc: 'Assigned classes, subject periods, clash detection, and substitute teacher cover.' },
                { name: 'Performance & Appraisals', desc: 'Syllabus completion percentage, student feedback ratings, annual reviews.' }
              ]}
            />
          }
        />

        <Route
          path="attendance"
          element={
            <ModulePlaceholder
              title="Smart Student & Staff Attendance Engine"
              department="STUDENT AFFAIRS"
              description="Daily, class-wise, period-wise attendance marking, QR/Biometric gate sync, and low-attendance parent alerts"
              icon={CalendarCheck}
              features={[
                { name: 'Class & Period Attendance', desc: 'Present, Absent, Late, Half-day, Leave statuses with percentage calculations.' },
                { name: 'Staff Check-In & Check-Out', desc: 'Daily biometric/QR terminal integration, duty leaves, late-arrival registers.' },
                { name: 'Automated Parent SMS & Alerts', desc: 'Instant absence notifications to parents and low-attendance threshold warnings.' }
              ]}
            />
          }
        />

        <Route
          path="examinations"
          element={
            <ModulePlaceholder
              title="CBSE / ICSE Examination & Report Card Generation"
              department="EXAMINATION CONTROLLER"
              description="Exam schedules, theory/practical marks entry, 9-point CBSE grading calculations, and high-fidelity PDF report cards"
              icon={Award}
              features={[
                { name: 'Examination Scheduler', desc: 'Unit Tests, Term 1, Half-Yearly, Pre-Boards, Annual CBSE Exams.' },
                { name: 'Marks Entry & Lockout Workflow', desc: 'Teacher-wise entry with verification approval and immutable audit lock.' },
                { name: 'PDF Report Cards & Admit Cards', desc: 'Automated printable report cards with school seal, logo, and QR verification.' }
              ]}
            />
          }
        />

        <Route
          path="fees"
          element={
            <ModulePlaceholder
              title="Fee Invoicing, Online Payments & Accounts Ledger"
              department="ACCOUNTS & FINANCE"
              description="Class fee structures, quarterly tuition billing, UPI & Razorpay gateway settlement, automated PDF receipts"
              icon={CreditCard}
              features={[
                { name: 'Quarterly Invoicing & Concessions', desc: 'Sibling discounts, scholarships, admission charges, transport and lab fees.' },
                { name: 'Payment Gateway Integration', desc: 'Instant UPI, QR, Credit/Debit card settlement with automated digital receipts.' },
                { name: 'Fee Defaulters & Balance Ledgers', desc: 'Overdue fee reminders, penalty waivers, daily cash book, and monthly balances.' }
              ]}
            />
          }
        />

        <Route
          path="timetable"
          element={
            <ModulePlaceholder
              title="Clash-Free Academic Timetable & Scheduling"
              department="ACADEMICS"
              description="Class-wise and teacher-wise schedule management, room allocations, break intervals, and substitute staffing"
              icon={CalendarCheck}
              features={[
                { name: 'Class Timetable Matrix', desc: '6-period daily schedule with subject allocations and teacher mapping.' },
                { name: 'Teacher Availability & Clashes', desc: 'Automatic detection of duplicate teacher assignments across rooms.' },
                { name: 'Substitute Teacher Allocation', desc: 'Instant substitute assignment when faculty is on approved leave.' }
              ]}
            />
          }
        />

        <Route
          path="lms"
          element={
            <ModulePlaceholder
              title="Digital Classroom LMS & Homework Submissions"
              department="DIGITAL LEARNING"
              description="Homework assignment, study material notes, chapter-wise learning media, and online practice quizzes"
              icon={BookOpen}
              features={[
                { name: 'Digital Homework & Assignments', desc: 'Submission deadlines, PDF file uploads, teacher grading & feedback.' },
                { name: 'Subject Notes & Video Repository', desc: 'Chapter-wise CBSE syllabus materials, presentations, and recorded lessons.' },
                { name: 'Online Practice Quizzes', desc: 'Automated MCQ assessments with immediate score calculation and review.' }
              ]}
            />
          }
        />

        <Route
          path="payroll"
          element={
            <ModulePlaceholder
              title="HR, Leaves & Statutory Payroll Engine"
              department="HUMAN RESOURCES"
              description="Monthly staff payroll calculation, basic, HRA, DA, PF/ESI/TDS deductions, and downloadable PDF payslips"
              icon={Briefcase}
              features={[
                { name: 'Automated Payroll Generator', desc: 'Calculates gross salary, provident fund (PF), ESI, and tax deductions.' },
                { name: 'Leave Management & Balances', desc: 'Casual, medical, maternity, and duty leave approvals with balance counters.' },
                { name: 'PDF Payslip Generation', desc: 'Institutional monthly salary slip with official breakdown and digital signature.' }
              ]}
            />
          }
        />

        <Route
          path="transport"
          element={
            <ModulePlaceholder
              title="Fleet, Bus Routes & Real-Time Student Transport"
              department="TRANSPORT DEPT"
              description="Vehicle maintenance, driver profiles, route stops, student bus allocation, and real-time tracking"
              icon={Bus}
              features={[
                { name: 'Fleet & Vehicle Registrations', desc: 'Insurance reminders, fitness certificate expiry alerts, seating capacities.' },
                { name: 'Route & Stop Management', desc: 'Pickup and drop timings, stop-wise fee mapping, and driver assignments.' },
                { name: 'Student Manifest & Boarding Log', desc: 'Real-time boarding confirmation and parent SMS arrival alerts.' }
              ]}
            />
          }
        />

        <Route
          path="library"
          element={
            <ModulePlaceholder
              title="Library Catalog & Barcode Circulation"
              department="LIBRARY DEPT"
              description="ISBN cataloging, rack locations, barcode book issues, returns, reservations, and overdue fine management"
              icon={Library}
              features={[
                { name: 'Book Catalog & ISBN Lookup', desc: 'Author, publisher, edition, shelf rack index, and total available copies.' },
                { name: 'Circulation & Due Date Engine', desc: 'Student and staff book lending history, issue timestamps, and returns.' },
                { name: 'Overdue Fine Collection', desc: 'Automatic fine calculation per overdue day and lost book reconciliation.' }
              ]}
            />
          }
        />

        <Route
          path="inventory"
          element={
            <ModulePlaceholder
              title="Campus Inventory, Assets & Vendor Management"
              department="OPERATIONS"
              description="Stationery, uniforms, lab equipment, IT assets, purchase orders, vendor registry, and low-stock alerts"
              icon={Layers}
              features={[
                { name: 'Stock & Asset Registry', desc: 'Tracking consumables, computers, science laboratory gear, and furniture.' },
                { name: 'Purchase Orders & Vendors', desc: 'Vendor directory, quotations, purchase order workflows, and goods receipts.' },
                { name: 'Low Stock Auto-Alerts', desc: 'Notification triggers when stationery or uniforms dip below safety thresholds.' }
              ]}
            />
          }
        />

        <Route
          path="hostel"
          element={
            <ModulePlaceholder
              title="Hostel Rooms, Bed Allocation & Mess Management"
              department="HOSTEL WARDEN"
              description="Hostel block registry, room and bed assignments, evening roll-calls, mess menus, and visitor logs"
              icon={Building}
              features={[
                { name: 'Room & Bed Allocations', desc: 'AC/Non-AC block rooms, occupied beds, per-bed fee mapping, and vacancy.' },
                { name: 'Curfew & Night Attendance', desc: 'Warden roll-call register, outing passes, and gate departure authorization.' },
                { name: 'Mess & Meal Schedules', desc: 'Weekly nutritional meal menus and student dietary preference logs.' }
              ]}
            />
          }
        />

        <Route
          path="medical"
          element={
            <ModulePlaceholder
              title="School Infirmary & Medical Health Records"
              department="HEALTH & WELLNESS"
              description="Confidential medical profiles, student allergy alerts, first-aid logs, and infirmary visit registers"
              icon={HeartPulse}
              features={[
                { name: 'Restricted Medical Profiles', desc: 'Blood group, chronic allergies, vaccination history, and emergency hospital.' },
                { name: 'Infirmary Visit Register', desc: 'Symptoms, treatment given, nurse observations, and medicine dosage logs.' },
                { name: 'Emergency Parent Alerts', desc: 'Instant dispatch of infirmary notices to parents in acute conditions.' }
              ]}
            />
          }
        />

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
          path="visitors"
          element={
            <ModulePlaceholder
              title="Gate Pass & Campus Visitor Security"
              department="SECURITY & RECEPTION"
              description="Visitor identity verification, purpose of visit, host approval, digital visitor passes, and early student departures"
              icon={DoorOpen}
              features={[
                { name: 'Visitor Digital Registration', desc: 'Photo capture, phone OTP / ID verification, and purpose of meeting.' },
                { name: 'Host Approval & Gate Pass', desc: 'Staff approval notification before gate entry and printable QR badge.' },
                { name: 'Student Early Pickup Authorization', desc: 'Verifies authorized parent identity before permitting early exit.' }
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

        {/* Dedicated Portals */}
        <Route
          path="portal/student"
          element={
            <ModulePlaceholder
              title="Student Digital Portal"
              department="MY LEARNING"
              description="Digital student ID card, today's timetable, exam datesheet, online homework submissions, and CBSE report cards"
              icon={GraduationCap}
              features={[
                { name: 'Digital Student ID Card', desc: 'Barcode student badge with admission number, class, and blood group.' },
                { name: 'Class Timetable & Homework', desc: 'Today\'s 6 periods, assigned tasks, and digital submission upload.' },
                { name: 'My Examination Results', desc: 'Term marks, grades, attendance percentage, and downloadable report cards.' }
              ]}
            />
          }
        />

        <Route
          path="portal/parent"
          element={
            <ModulePlaceholder
              title="Parent & Guardian Digital Portal"
              department="PARENT 360°"
              description="Multi-child switcher, daily attendance tracking, quarterly fee payments, teacher communications, and report cards"
              icon={Users}
              features={[
                { name: 'Multi-Child Profile Switcher', desc: 'Easily switch between siblings enrolled in different classes.' },
                { name: 'Online Fee Payment (UPI/Cards)', desc: 'Pay quarterly school fees securely and download instant receipts.' },
                { name: 'Attendance & Result Tracker', desc: 'Real-time morning check-in alerts, remarks, and examination marksheets.' }
              ]}
            />
          }
        />

        <Route
          path="portal/teacher"
          element={
            <ModulePlaceholder
              title="Teacher & Digital Classroom Portal"
              department="TEACHER CONSOLE"
              description="Assigned classes, daily period timetable, attendance marking, homework creation, and CBSE marks entry"
              icon={BookOpen}
              features={[
                { name: 'Class Attendance Register', desc: 'Quick-tap student presence marking with automatic tally.' },
                { name: 'Examination Gradebook Entry', desc: 'Enter theory and practical marks with instant total & grade calculation.' },
                { name: 'Homework & Study Material Dispatch', desc: 'Assign homework with attachments and review submitted student work.' }
              ]}
            />
          }
        />
      </Route>

      {/* 404 Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;
