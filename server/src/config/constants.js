/**
 * Enterprise School ERP System Constants & Enums
 */

export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  SCHOOL_OWNER: 'school_owner',
  PRINCIPAL: 'principal',
  VICE_PRINCIPAL: 'vice_principal',
  ADMIN_STAFF: 'admin_staff',
  ADMISSION_OFFICER: 'admission_officer',
  ACCOUNTANT: 'accountant',
  HR_MANAGER: 'hr_manager',
  TEACHER: 'teacher',
  STUDENT: 'student',
  PARENT: 'parent',
  EXAM_CONTROLLER: 'exam_controller',
  LIBRARIAN: 'librarian',
  TRANSPORT_MANAGER: 'transport_manager',
  BUS_DRIVER: 'bus_driver',
  HOSTEL_WARDEN: 'hostel_warden',
  SCHOOL_NURSE: 'school_nurse',
  COUNSELOR: 'counselor',
  RECEPTIONIST: 'receptionist',
  INVENTORY_MANAGER: 'inventory_manager',
  IT_ADMIN: 'it_admin'
};

export const ROLE_LABELS = {
  [ROLES.SUPER_ADMIN]: 'Super Admin',
  [ROLES.SCHOOL_OWNER]: 'School Owner / Management',
  [ROLES.PRINCIPAL]: 'Principal',
  [ROLES.VICE_PRINCIPAL]: 'Vice Principal',
  [ROLES.ADMIN_STAFF]: 'Admin Staff',
  [ROLES.ADMISSION_OFFICER]: 'Admission Officer',
  [ROLES.ACCOUNTANT]: 'Accountant',
  [ROLES.HR_MANAGER]: 'HR Manager',
  [ROLES.TEACHER]: 'Teacher',
  [ROLES.STUDENT]: 'Student',
  [ROLES.PARENT]: 'Parent / Guardian',
  [ROLES.EXAM_CONTROLLER]: 'Examination Controller',
  [ROLES.LIBRARIAN]: 'Librarian',
  [ROLES.TRANSPORT_MANAGER]: 'Transport Manager',
  [ROLES.BUS_DRIVER]: 'Bus Driver',
  [ROLES.HOSTEL_WARDEN]: 'Hostel Warden',
  [ROLES.SCHOOL_NURSE]: 'School Nurse',
  [ROLES.COUNSELOR]: 'Counselor',
  [ROLES.RECEPTIONIST]: 'Receptionist',
  [ROLES.INVENTORY_MANAGER]: 'Inventory Manager',
  [ROLES.IT_ADMIN]: 'IT Administrator'
};

export const BOARDS = {
  MPBSE: 'MP Board (MPBSE)',
  CBSE: 'CBSE',
  ICSE: 'ICSE',
  STATE_BOARD: 'State Board',
  IB: 'International Baccalaureate',
  CAMBRIDGE: 'Cambridge (IGCSE)'
};

export const ATTENDANCE_STATUS = {
  PRESENT: 'Present',
  ABSENT: 'Absent',
  LATE: 'Late',
  HALF_DAY: 'Half-Day',
  LEAVE: 'Approved Leave'
};

export const PAYMENT_MODES = {
  CASH: 'Cash',
  UPI: 'UPI',
  NET_BANKING: 'Net Banking',
  CHEQUE: 'Cheque',
  CARD: 'Credit/Debit Card',
  ONLINE_GATEWAY: 'Online Gateway'
};

export const INVOICE_STATUS = {
  UNPAID: 'Unpaid',
  PARTIALLY_PAID: 'Partially Paid',
  PAID: 'Paid',
  OVERDUE: 'Overdue',
  CANCELLED: 'Cancelled'
};

export const MODULES = [
  'superadmin',
  'students',
  'teachers',
  'attendance',
  'examinations',
  'fees',
  'admissions',
  'parent_portal',
  'student_portal',
  'teacher_portal',
  'timetable',
  'lms',
  'library',
  'transport',
  'hr_payroll',
  'inventory',
  'hostel',
  'medical',
  'visitor_gate',
  'sports_events',
  'ai_assistant',
  'analytics'
];

/**
 * CBSE 9-Point Grading Scale Matrix
 */
export const CBSE_GRADING_SCALE = [
  { grade: 'A1', minMarks: 91, maxMarks: 100, gradePoint: 10.0, remark: 'Outstanding' },
  { grade: 'A2', minMarks: 81, maxMarks: 90, gradePoint: 9.0, remark: 'Excellent' },
  { grade: 'B1', minMarks: 71, maxMarks: 80, gradePoint: 8.0, remark: 'Very Good' },
  { grade: 'B2', minMarks: 61, maxMarks: 70, gradePoint: 7.0, remark: 'Good' },
  { grade: 'C1', minMarks: 51, maxMarks: 60, gradePoint: 6.0, remark: 'Above Average' },
  { grade: 'C2', minMarks: 41, maxMarks: 50, gradePoint: 5.0, remark: 'Average' },
  { grade: 'D',  minMarks: 33, maxMarks: 40, gradePoint: 4.0, remark: 'Marginal' },
  { grade: 'E1', minMarks: 21, maxMarks: 32, gradePoint: 0.0, remark: 'Needs Improvement / Compartment' },
  { grade: 'E2', minMarks: 0,  maxMarks: 20, gradePoint: 0.0, remark: 'Unsatisfactory' }
];

export const getCbseGrade = (percentage) => {
  const p = Math.round(percentage);
  const found = CBSE_GRADING_SCALE.find(g => p >= g.minMarks && p <= g.maxMarks);
  return found || CBSE_GRADING_SCALE[CBSE_GRADING_SCALE.length - 1];
};

export const MPBSE_GRADING_SCALE = CBSE_GRADING_SCALE;
export const getMpBoardGrade = getCbseGrade;

