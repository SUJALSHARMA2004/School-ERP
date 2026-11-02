import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  userId: null,
  employeeCode: 'EMP-2026-001',
  designation: 'Senior PGT Mathematics',
  department: 'Academics',
  joiningDate: '2022-07-01',
  qualification: 'M.Sc. Mathematics, B.Ed.',
  experienceYears: 8,
  specialization: 'Advanced Calculus & Algebra',
  employmentType: 'Full-Time', // Full-Time, Contract, Part-Time
  employmentStatus: 'Active', // Active, Probation, Resigned, Terminated
  assignedSubjects: [],
  assignedClasses: [],
  emergencyContact: {
    contactPerson: 'Sunita Verma',
    relationship: 'Spouse',
    phone: '+91 98111 22334'
  },
  bankDetails: {
    bankName: 'State Bank of India',
    accountNumber: 'XXXXXX5678',
    ifscCode: 'SBIN0001234',
    panNumber: 'ABCDE1234F'
  },
  salaryStructure: {
    basicSalary: 45000,
    hra: 18000,
    da: 9000,
    allowances: 3000,
    pfDeduction: 5400,
    tdsDeduction: 2000,
    netSalary: 64600
  }
};

export const Employee = registerModel('Employee', null, defaultSchema);
export default Employee;

