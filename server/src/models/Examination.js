import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  academicYearId: null,
  examName: 'Mid-Term Examination 2026',
  examType: 'Half_Yearly', // Unit_Test, Half_Yearly, Pre_Board, Annual
  startDate: '2026-09-15',
  endDate: '2026-09-28',
  gradingSystem: 'CBSE_CCE',
  isPublished: true,
  status: 'active'
};

export const Examination = registerModel('Examination', null, defaultSchema);
export default Examination;

