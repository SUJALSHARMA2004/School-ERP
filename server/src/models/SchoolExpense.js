import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  category: 'Campus Utilities', // Faculty Salaries, Campus Utilities, IT & Lab, Transport Fleet, Infrastructure, Sports & Events
  title: 'Monthly High-Speed Fiber Internet & Server Hosting',
  amount: 28500,
  expenseDate: new Date().toISOString().split('T')[0],
  vendorName: 'Airtel Enterprise Broadband',
  paymentMode: 'Net Banking', // Cash, UPI, Net Banking, Cheque
  invoiceReference: 'INV-AIR-8921',
  approvedBy: null,
  approvedByName: 'Principal',
  remarks: 'Monthly institutional connection bill',
  status: 'Approved'
};

export const SchoolExpense = registerModel('SchoolExpense', null, defaultSchema);
export default SchoolExpense;

