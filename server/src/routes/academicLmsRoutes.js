import express from 'express';
import {
  getTimetableSlots,
  saveTimetableSlot,
  assignSubstitute,
  getHomeworkList,
  createHomework,
  getHomeworkSubmissions,
  evaluateSubmission,
  getNotices,
  publishNotice
} from '../controllers/academicLmsController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/rbacMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

router.use(protect);

// Timetable routes
router.get('/timetable/slots', getTimetableSlots);
router.post('/timetable/slots', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.ADMIN_STAFF, ROLES.TEACHER), saveTimetableSlot);
router.post('/timetable/substitute', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.ADMIN_STAFF), assignSubstitute);

// LMS & Homework routes
router.get('/homework', getHomeworkList);
router.post('/homework', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.TEACHER), createHomework);
router.get('/homework/:homeworkId/submissions', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.TEACHER), getHomeworkSubmissions);
router.post('/homework/submissions/:submissionId/evaluate', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.TEACHER), evaluateSubmission);

// Circulars & Notices routes
router.get('/notices', getNotices);
router.post('/notices', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.ADMIN_STAFF, ROLES.TEACHER), publishNotice);

export default router;
