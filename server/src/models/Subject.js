import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  subjectName: 'Mathematics',
  subjectCode: 'MATH101',
  type: 'Core', // Core, Elective, Practical, Co-Scholastic
  creditHours: 5,
  status: 'active'
};

export const Subject = registerModel('Subject', null, defaultSchema);
export default Subject;

