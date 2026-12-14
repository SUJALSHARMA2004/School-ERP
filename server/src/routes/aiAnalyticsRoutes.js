import express from 'express';
import {
  generateQuestionPaper,
  generateReportCardRemarks,
  diagnoseDeficit,
  getOasisAnalytics,
  getCounselingSessions,
  bookCounselingSession
} from '../controllers/aiAnalyticsController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/rbacMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

router.use(protect);

// AI Cognitive Engine endpoints
router.post('/generate-question-paper', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.TEACHER, ROLES.EXAM_CONTROLLER), generateQuestionPaper);
router.post('/generate-remarks', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.TEACHER, ROLES.COUNSELOR), generateReportCardRemarks);
router.post('/diagnose-deficit', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.TEACHER, ROLES.COUNSELOR), diagnoseDeficit);

// Analytics endpoints
router.get('/oasis-summary', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.EXAM_CONTROLLER), getOasisAnalytics);

// Counseling endpoints
router.get('/counseling-sessions', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.COUNSELOR), getCounselingSessions);
router.post('/counseling-sessions', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.COUNSELOR), bookCounselingSession);

export default router;
