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

const router = express.Router();

router.use(protect);

// Timetable routes
router.get('/timetable/slots', getTimetableSlots);
router.post('/timetable/slots', saveTimetableSlot);
router.post('/timetable/substitute', assignSubstitute);

// LMS & Homework routes
router.get('/homework', getHomeworkList);
router.post('/homework', createHomework);
router.get('/homework/:homeworkId/submissions', getHomeworkSubmissions);
router.post('/homework/submissions/:submissionId/evaluate', evaluateSubmission);

// Circulars & Notices routes
router.get('/notices', getNotices);
router.post('/notices', publishNotice);

export default router;
