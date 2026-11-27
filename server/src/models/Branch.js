import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchName: 'Garhi Main Campus',
  branchCode: 'CCHS-GARHI-01',
  address: 'Main Campus, Garhi, Madhya Pradesh',
  phone: '+91 7682 245001',
  email: 'info@careerconvent.edu.in',
  isMainBranch: true,
  status: 'active'
};

export const Branch = registerModel('Branch', null, defaultSchema);
export default Branch;

