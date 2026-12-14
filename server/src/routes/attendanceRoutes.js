import express from 'express';
import {
  getStudentRoster,
  markStudentAttendance,
  getLowAttendanceAlerts,
  getStaffAttendance,
  markStaffCheckIn
} from '../controllers/attendanceController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/rbacMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

router.use(protect);

// Student Attendance
router.get('/students/roster', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.TEACHER, ROLES.ADMIN_STAFF), getStudentRoster);

router.post('/students/mark', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.TEACHER), markStudentAttendance);

router.get('/students/low-attendance-alerts', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.TEACHER), getLowAttendanceAlerts);

// Staff Attendance
router.get('/staff', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.HR_MANAGER, ROLES.ADMIN_STAFF), getStaffAttendance);

router.post('/staff/check-in', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.HR_MANAGER, ROLES.RECEPTIONIST, ROLES.ADMIN_STAFF, ROLES.TEACHER), markStaffCheckIn);

export default router;

