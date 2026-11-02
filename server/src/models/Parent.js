import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  userId: null,
  studentIds: [], // List of student IDs linked to this parent account
  fatherName: 'Rajesh Sharma',
  fatherPhone: '+91 98444 55667',
  fatherEmail: 'parent@schoolerp.in',
  fatherOccupation: 'Chartered Accountant',
  motherName: 'Sunita Sharma',
  motherPhone: '+91 98444 55668',
  motherEmail: 'sunita.sharma@gmail.com',
  motherOccupation: 'Professor',
  guardianName: '',
  guardianPhone: '',
  guardianRelation: '',
  residentialAddress: 'Flat 402, Royal Enclave, Sector 14, New Delhi',
  permanentAddress: 'Flat 402, Royal Enclave, Sector 14, New Delhi',
  annualIncome: '18,00,000',
  status: 'active'
};

export const Parent = registerModel('Parent', null, defaultSchema);
export default Parent;

