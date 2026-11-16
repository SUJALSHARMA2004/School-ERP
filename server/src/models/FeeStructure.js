import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  academicYearId: null,
  className: 'Class 10',
  feeHeads: [
    { headName: 'Tuition Fee (Quarterly)', amount: 18000, frequency: 'Quarterly' },
    { headName: 'Development & Infrastructure Fee', amount: 3500, frequency: 'Quarterly' },
    { headName: 'Computer & Science Lab Charges', amount: 3000, frequency: 'Quarterly' },
    { headName: 'Annual Library & Examination Fee', amount: 2500, frequency: 'Annual' }
  ],
  totalAnnualFee: 100000,
  dueCycleDays: 15,
  lateFinePerDay: 50,
  status: 'active'
};

export const FeeStructure = registerModel('FeeStructure', null, defaultSchema);
export default FeeStructure;

