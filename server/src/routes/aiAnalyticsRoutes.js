import express from 'express';
import {
  generateQuestionPaper,
  generateReportCardRemarks,
  diagnoseDeficit,
  getOasisAnalytics,
  getCounselingSessions,
  bookCounselingSession
} from '../controllers/aiAnalyticsController.js';

const router = express.Router();

// AI Cognitive Engine endpoints
router.post('/generate-question-paper', generateQuestionPaper);
router.post('/generate-remarks', generateReportCardRemarks);
router.post('/diagnose-deficit', diagnoseDeficit);

// Analytics endpoints
router.get('/oasis-summary', getOasisAnalytics);

// Counseling endpoints
router.get('/counseling-sessions', getCounselingSessions);
router.post('/counseling-sessions', bookCounselingSession);

export default router;
