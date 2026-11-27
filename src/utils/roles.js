/**
 * Role-Based Access Control (RBAC) Definitions & Navigation Mapping
 * Career Convent High School Garhi - MP Board ERP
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

/**
 * Returns default landing route for any persona
 */
export const getRoleDefaultPath = (role) => {
  switch (role) {
    case 'student':
      return '/portal/student';
    case 'parent':
      return '/portal/parent';
    case 'teacher':
      return '/portal/teacher';
    case 'accountant':
      return '/fees';
    case 'librarian':
      return '/library';
    case 'transport_manager':
    case 'bus_driver':
      return '/transport';
    case 'counselor':
      return '/counseling';
    case 'school_nurse':
      return '/medical';
    case 'hostel_warden':
      return '/hostel';
    case 'admission_officer':
      return '/admissions';
    case 'hr_manager':
      return '/payroll';
    case 'receptionist':
      return '/visitors';
    case 'inventory_manager':
      return '/inventory';
    case 'exam_controller':
      return '/examinations';
    default:
      return '/dashboard';
  }
};

/**
 * Route-level permission map: which roles can access each URL path
 */
export const ROUTE_PERMISSIONS = {
  // Master Command
  '/dashboard': ['super_admin', 'school_owner', 'principal', 'vice_principal', 'admin_staff', 'accountant', 'hr_manager', 'it_admin'],
  '/schools': ['super_admin', 'school_owner', 'it_admin'],
  '/audit-logs': ['super_admin', 'it_admin'],

  // Dedicated Portals
  '/portal/student': ['student', 'super_admin', 'school_owner', 'principal'],
  '/portal/parent': ['parent', 'super_admin', 'school_owner', 'principal'],
  '/portal/teacher': ['teacher', 'super_admin', 'school_owner', 'principal', 'vice_principal'],

  // Academic & Student Management
  '/admissions': ['super_admin', 'school_owner', 'principal', 'vice_principal', 'admission_officer', 'admin_staff', 'receptionist'],
  '/students': ['super_admin', 'school_owner', 'principal', 'vice_principal', 'teacher', 'admin_staff', 'accountant', 'counselor', 'exam_controller', 'librarian', 'transport_manager', 'hostel_warden', 'school_nurse'],
  '/students/:id/360': ['super_admin', 'school_owner', 'principal', 'vice_principal', 'teacher', 'admin_staff', 'accountant', 'counselor', 'exam_controller'],
  '/teachers': ['super_admin', 'school_owner', 'principal', 'vice_principal', 'hr_manager', 'admin_staff'],
  '/attendance': ['super_admin', 'school_owner', 'principal', 'vice_principal', 'teacher', 'admin_staff'],
  '/attendance/staff': ['super_admin', 'school_owner', 'principal', 'vice_principal', 'hr_manager', 'admin_staff'],
  '/examinations': ['super_admin', 'school_owner', 'principal', 'vice_principal', 'exam_controller', 'teacher'],
  '/examinations/marks-entry': ['super_admin', 'school_owner', 'principal', 'vice_principal', 'exam_controller', 'teacher'],
  '/examinations/report-card': ['super_admin', 'school_owner', 'principal', 'vice_principal', 'exam_controller', 'teacher', 'student', 'parent'],
  '/timetable': ['super_admin', 'school_owner', 'principal', 'vice_principal', 'teacher', 'student', 'admin_staff'],
  '/lms': ['super_admin', 'school_owner', 'principal', 'vice_principal', 'teacher', 'student'],
  '/notices': 'all',

  // Finance & HR
  '/fees': ['super_admin', 'school_owner', 'principal', 'accountant', 'parent', 'admin_staff', 'admission_officer'],
  '/finance/expenses': ['super_admin', 'school_owner', 'principal', 'accountant'],
  '/payroll': ['super_admin', 'school_owner', 'principal', 'hr_manager', 'accountant'],

  // Operations
  '/transport': ['super_admin', 'school_owner', 'principal', 'transport_manager', 'bus_driver', 'parent', 'admin_staff'],
  '/library': ['super_admin', 'school_owner', 'principal', 'librarian', 'teacher', 'student'],
  '/inventory': ['super_admin', 'school_owner', 'principal', 'inventory_manager', 'admin_staff'],
  '/hostel': ['super_admin', 'school_owner', 'principal', 'hostel_warden', 'admin_staff'],
  '/medical': ['super_admin', 'school_owner', 'principal', 'school_nurse', 'hostel_warden'],
  '/visitors': ['super_admin', 'school_owner', 'principal', 'receptionist', 'admin_staff'],

  // AI & Analytics
  '/counseling': ['super_admin', 'school_owner', 'principal', 'counselor'],
  '/ai-assistant': ['super_admin', 'school_owner', 'principal', 'vice_principal', 'teacher', 'counselor', 'exam_controller'],
  '/analytics': ['super_admin', 'school_owner', 'principal', 'vice_principal', 'exam_controller']
};

/**
 * Checks if a given role is allowed to view the path
 */
export const isRouteAllowed = (role, path) => {
  if (!role || role === 'super_admin' || role === 'school_owner') return true;
  
  // Find matching route permission
  const allowed = ROUTE_PERMISSIONS[path];
  if (allowed === 'all') return true;
  if (Array.isArray(allowed)) {
    return allowed.includes(role);
  }
  
  // Dynamic path matching e.g. /students/123/360
  if (path.startsWith('/students/') && path.endsWith('/360')) {
    return ROUTE_PERMISSIONS['/students/:id/360'].includes(role);
  }

  return true;
};
