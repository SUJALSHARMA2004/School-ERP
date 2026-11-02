import express from 'express';
import {
  getTeachers,
  getTeacherById,
  createTeacher,
  uploadEmployeeDocument
} from '../controllers/teacherController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/rbacMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

router.use(protect);

router.get('/', authorize(ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.HR_MANAGER, ROLES.ADMIN_STAFF), getTeachers);

router.get('/:id', authorize(ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.HR_MANAGER, ROLES.TEACHER), getTeacherById);

router.post('/', authorize(ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.HR_MANAGER), createTeacher);

router.post('/:employeeId/documents', authorize(ROLES.SUPER_ADMIN, ROLES.HR_MANAGER, ROLES.PRINCIPAL), upload.single('document'), uploadEmployeeDocument);

export default router;

