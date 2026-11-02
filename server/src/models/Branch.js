import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchName: 'Main Campus',
  branchCode: 'DEL-MAIN',
  address: 'Sector 14, Institutional Area, New Delhi',
  phone: '+91 11 4982 0001',
  email: 'delhi.main@delhipublic.edu.in',
  isMainBranch: true,
  status: 'active'
};

export const Branch = registerModel('Branch', null, defaultSchema);
export default Branch;

