import express from 'express';
import {
  getPayrollRecords,
  generateMonthlyPayroll,
  getEmployeePayslip
} from '../controllers/hrPayrollController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/rbacMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

router.use(protect);

router.get('/records', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.HR_MANAGER, ROLES.ACCOUNTANT), getPayrollRecords);

router.post('/generate', authorize(ROLES.SUPER_ADMIN, ROLES.HR_MANAGER, ROLES.ACCOUNTANT), generateMonthlyPayroll);

router.get('/payslip/:id', authorize(ROLES.SUPER_ADMIN, ROLES.HR_MANAGER, ROLES.ACCOUNTANT, ROLES.TEACHER), getEmployeePayslip);

export default router;

