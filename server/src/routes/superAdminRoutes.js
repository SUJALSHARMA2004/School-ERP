import express from 'express';
import {
  getDashboardSummary,
  getSchools,
  createSchool,
  updateSchool,
  getBranches,
  createBranch,
  getAuditLogs,
  toggleModule,
  getDatabaseStats
} from '../controllers/superAdminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/rbacMiddleware.js';
import { auditAction } from '../middleware/auditMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

// All super admin routes require authentication and SUPER_ADMIN or SCHOOL_OWNER role
router.use(protect);
router.use(authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER));

router.get('/dashboard-summary', getDashboardSummary);
router.get('/schools', getSchools);
router.post('/schools', auditAction('SCHOOLS', 'CREATE_SCHOOL'), createSchool);
router.put('/schools/:id', auditAction('SCHOOLS', 'UPDATE_SCHOOL'), updateSchool);

router.get('/branches', getBranches);
router.post('/branches', auditAction('BRANCHES', 'CREATE_BRANCH'), createBranch);

router.get('/audit-logs', getAuditLogs);
router.post('/toggle-module', auditAction('SETTINGS', 'TOGGLE_MODULE'), toggleModule);
router.get('/database-stats', getDatabaseStats);

export default router;

