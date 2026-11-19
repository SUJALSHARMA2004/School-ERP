import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  title: 'Concepts of Physics (Vol 1 & 2)',
  author: 'Dr. H.C. Verma',
  isbn: '978-8177091878',
  publisher: 'Bharati Bhawan',
  edition: '2025 Revised Edition',
  category: 'Science & Physics',
  shelfRackNumber: 'Rack B-14',
  totalCopies: 15,
  availableCopies: 12,
  price: 450,
  barcode: 'LIB-PHY-01042',
  status: 'available'
};

export const LibraryBook = registerModel('LibraryBook', null, defaultSchema);
export default LibraryBook;

