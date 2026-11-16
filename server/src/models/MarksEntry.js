import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  examId: null,
  examSubjectId: null,
  studentId: null,
  studentName: '',
  rollNumber: '1',
  subjectName: 'Mathematics Standard',
  theoryMarks: 72,
  practicalMarks: 0,
  internalMarks: 18,
  totalMarks: 90,
  maxTotalMarks: 100,
  percentage: 90.0,
  grade: 'A2',
  gradePoint: 9.0,
  remarks: 'Excellent mathematical aptitude and proofs.',
  isAbsent: false,
  enteredBy: null,
  enteredByName: 'Teacher',
  isLocked: false,
  lockedAt: null
};

export const MarksEntry = registerModel('MarksEntry', null, defaultSchema);
export default MarksEntry;

