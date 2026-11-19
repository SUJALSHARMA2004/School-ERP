import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  bookId: null,
  bookTitle: 'Concepts of Physics (Vol 1 & 2)',
  barcode: 'LIB-PHY-01042',
  borrowerType: 'Student', // Student or Staff
  borrowerId: null,
  borrowerName: 'Aarav Sharma',
  admissionOrEmployeeNumber: 'ADM-2026-001',
  issueDate: new Date().toISOString().split('T')[0],
  dueDate: new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0],
  returnDate: null,
  fineAmount: 0,
  finePaid: false,
  status: 'Issued' // Issued, Returned, Overdue
};

export const LibraryBorrow = registerModel('LibraryBorrow', null, defaultSchema);
export default LibraryBorrow;

