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

// All super admin routes require authentication
router.use(protect);

// Operational leadership (Principal, VP, Accountant, HR, Admin Staff, IT) can read summary & branches
router.get(
  '/dashboard-summary',
  authorize(
    ROLES.SUPER_ADMIN,
    ROLES.SCHOOL_OWNER,
    ROLES.PRINCIPAL,
    ROLES.VICE_PRINCIPAL,
    ROLES.ADMIN_STAFF,
    ROLES.ACCOUNTANT,
    ROLES.HR_MANAGER,
    ROLES.IT_ADMIN
  ),
  getDashboardSummary
);
router.get(
  '/branches',
  authorize(
    ROLES.SUPER_ADMIN,
    ROLES.SCHOOL_OWNER,
    ROLES.PRINCIPAL,
    ROLES.VICE_PRINCIPAL,
    ROLES.ADMIN_STAFF,
    ROLES.IT_ADMIN
  ),
  getBranches
);

// Master Governance routes strictly for Super Admin, School Owner & IT Admin
router.get('/schools', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.IT_ADMIN), getSchools);
router.post('/schools', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER), auditAction('SCHOOLS', 'CREATE_SCHOOL'), createSchool);
router.put('/schools/:id', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER), auditAction('SCHOOLS', 'UPDATE_SCHOOL'), updateSchool);

router.post('/branches', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER), auditAction('BRANCHES', 'CREATE_BRANCH'), createBranch);

router.get('/audit-logs', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.IT_ADMIN), getAuditLogs);
router.post('/toggle-module', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER), auditAction('SETTINGS', 'TOGGLE_MODULE'), toggleModule);
router.get('/database-stats', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.IT_ADMIN), getDatabaseStats);

export default router;

