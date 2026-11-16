import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  feeInvoiceId: null,
  invoiceNumber: '',
  studentId: null,
  studentName: '',
  admissionNumber: '',
  transactionNumber: 'TXN-2026-0001',
  amountPaid: 24500,
  paymentDate: new Date().toISOString(),
  paymentMode: 'UPI', // Cash, UPI, NetBanking, Cheque, Card, Razorpay
  transactionReference: 'UPI/3829103910/SBI',
  receiptNumber: 'RCP-2026-1001',
  cashierId: null,
  cashierName: 'Accounts Officer',
  status: 'Success', // Success, Pending, Failed, Refunded
  remarks: 'Quarter 1 Tuition Fee Settled'
};

export const PaymentTransaction = registerModel('PaymentTransaction', null, defaultSchema);
export default PaymentTransaction;

