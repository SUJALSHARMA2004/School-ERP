import { registerModel } from '../config/db.js';
import { INVOICE_STATUS } from '../config/constants.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  studentId: null,
  academicYearId: null,
  invoiceNumber: 'INV-2026-001',
  billingCycle: 'Quarter 1 (Apr - Jun 2026)',
  lineItems: [
    { feeHeadName: 'Tuition Fee', originalAmount: 18000, discountAmount: 0, payableAmount: 18000 },
    { feeHeadName: 'Computer & Lab Fee', originalAmount: 3500, discountAmount: 0, payableAmount: 3500 },
    { feeHeadName: 'Development Fee', originalAmount: 2500, discountAmount: 0, payableAmount: 2500 }
  ],
  totalAmount: 24000,
  paidAmount: 24000,
  balanceAmount: 0,
  dueDate: '2026-04-15',
  lateFineApplied: 0,
  status: INVOICE_STATUS.PAID,
  paymentHistory: []
};

export const FeeInvoice = registerModel('FeeInvoice', null, defaultSchema);
export default FeeInvoice;

