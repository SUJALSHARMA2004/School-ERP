import express from 'express';
import {
  getExams,
  createExam,
  addExamSubject,
  getMarksEntrySheet,
  saveMarksEntry,
  generateStudentReportCard,
  getStudentReportCard
} from '../controllers/examController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/rbacMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

router.use(protect);

router.get('/', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.EXAM_CONTROLLER, ROLES.TEACHER, ROLES.STUDENT, ROLES.PARENT), getExams);

router.post('/', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.EXAM_CONTROLLER), createExam);

router.post('/subjects', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.EXAM_CONTROLLER), addExamSubject);

router.get('/marks-sheet', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.EXAM_CONTROLLER, ROLES.TEACHER), getMarksEntrySheet);

router.post('/save-marks', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.EXAM_CONTROLLER, ROLES.TEACHER), saveMarksEntry);

router.post('/generate-report-card', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.EXAM_CONTROLLER, ROLES.TEACHER), generateStudentReportCard);

router.get('/report-card/:studentId', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.EXAM_CONTROLLER, ROLES.TEACHER, ROLES.STUDENT, ROLES.PARENT), getStudentReportCard);

export default router;

