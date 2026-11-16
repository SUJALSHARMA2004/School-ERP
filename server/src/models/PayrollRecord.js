import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  employeeId: null,
  employeeName: 'Rajesh Kulkarni',
  employeeCode: 'EMP-T-042',
  designation: 'Senior PGT Mathematics',
  department: 'Academics',
  month: 'October',
  year: 2026,
  workingDays: 26,
  paidDays: 26,
  basicSalary: 45000,
  hra: 18000, // 40% of basic
  da: 9000,  // 20% of basic
  allowances: 3000,
  grossSalary: 75000,
  pfDeduction: 5400, // 12% statutory PF
  esiDeduction: 562, // 0.75% ESI (if applicable)
  tdsDeduction: 2500, // Tax Deducted at Source
  otherDeductions: 0,
  totalDeductions: 8462,
  netSalary: 66538,
  paymentStatus: 'Paid', // Paid, Unpaid, Pending
  paymentDate: new Date().toISOString(),
  paymentMode: 'Bank Transfer (NEFT)',
  transactionReference: 'NEFT/CMS/20261030/SBI',
  payslipNumber: 'PAY-2026-10-042'
};

export const PayrollRecord = registerModel('PayrollRecord', null, defaultSchema);
export default PayrollRecord;

