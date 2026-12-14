import express from 'express';
import {
  getStudents,
  getStudent360,
  createStudent,
  uploadStudentDocument,
  verifyStudentDocument
} from '../controllers/studentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/rbacMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

router.use(protect);

// Student Directory (students & parents receive scoped records in controller)
router.get('/', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.TEACHER, ROLES.ADMIN_STAFF, ROLES.ADMISSION_OFFICER, ROLES.ACCOUNTANT, ROLES.COUNSELOR, ROLES.EXAM_CONTROLLER, ROLES.LIBRARIAN, ROLES.TRANSPORT_MANAGER, ROLES.HOSTEL_WARDEN, ROLES.SCHOOL_NURSE, ROLES.STUDENT, ROLES.PARENT), getStudents);

// 360 Profile
router.get('/:id/360', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.TEACHER, ROLES.ADMIN_STAFF, ROLES.ADMISSION_OFFICER, ROLES.ACCOUNTANT, ROLES.COUNSELOR, ROLES.EXAM_CONTROLLER, ROLES.PARENT, ROLES.STUDENT), getStudent360);

// Register student
router.post('/', authorize(ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.ADMIN_STAFF, ROLES.ADMISSION_OFFICER), createStudent);

// Document upload & verification
router.post('/:studentId/documents', authorize(ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.ADMIN_STAFF, ROLES.ADMISSION_OFFICER), upload.single('document'), uploadStudentDocument);

router.patch('/documents/:docId/verify', authorize(ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.ADMIN_STAFF, ROLES.ADMISSION_OFFICER), verifyStudentDocument);

export default router;

