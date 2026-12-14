import express from 'express';
import {
  getParentDashboard,
  payChildFee,
  applyChildLeave,
  requestCertificate,
  getStudentDashboard,
  submitStudentHomework,
  getTeacherDashboard,
  createTeacherHomework
} from '../controllers/portalController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/rbacMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

router.use(protect);

// Parent Portal Routes
router.get('/parent/dashboard', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.PARENT), getParentDashboard);
router.post('/parent/pay-fee', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PARENT), payChildFee);
router.post('/parent/apply-leave', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PARENT), applyChildLeave);
router.post('/parent/request-certificate', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PARENT), requestCertificate);

// Student Portal Routes
router.get('/student/dashboard', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.STUDENT), getStudentDashboard);
router.post('/student/submit-homework', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.STUDENT), submitStudentHomework);

// Teacher Portal Routes
router.get('/teacher/dashboard', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.TEACHER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL), getTeacherDashboard);
router.post('/teacher/create-homework', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.TEACHER), createTeacherHomework);

export default router;

