import express from 'express';
import {
  getFeeStructures,
  createFeeStructure,
  getInvoices,
  generateClassInvoices,
  collectFeePayment,
  getFeeReceipt,
  getExpenses,
  recordExpense
} from '../controllers/financeController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/rbacMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

router.use(protect);

// Fee Structures
router.get('/structures', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.ACCOUNTANT, ROLES.ADMIN_STAFF, ROLES.ADMISSION_OFFICER, ROLES.PARENT), getFeeStructures);

router.post('/structures', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.ACCOUNTANT, ROLES.PRINCIPAL), createFeeStructure);

// Invoices
router.get('/invoices', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.ACCOUNTANT, ROLES.ADMIN_STAFF, ROLES.ADMISSION_OFFICER, ROLES.PARENT), getInvoices);

router.post('/invoices/generate-batch', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.ACCOUNTANT, ROLES.PRINCIPAL), generateClassInvoices);

// Fee Payments & Receipts
router.post('/payments/collect', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.ACCOUNTANT, ROLES.ADMIN_STAFF, ROLES.PARENT), collectFeePayment);

router.get('/receipts/:receiptNumber', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.ACCOUNTANT, ROLES.PARENT, ROLES.STUDENT, ROLES.ADMIN_STAFF), getFeeReceipt);

// Operating Expenses
router.get('/expenses', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.ACCOUNTANT), getExpenses);

router.post('/expenses', authorize(ROLES.SUPER_ADMIN, ROLES.ACCOUNTANT, ROLES.PRINCIPAL), recordExpense);

export default router;

