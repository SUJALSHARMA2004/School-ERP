import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  yearName: '2026-2027',
  startDate: '2026-04-01',
  endDate: '2027-03-31',
  isCurrent: true,
  status: 'active'
};

export const AcademicYear = registerModel('AcademicYear', null, defaultSchema);
export default AcademicYear;

