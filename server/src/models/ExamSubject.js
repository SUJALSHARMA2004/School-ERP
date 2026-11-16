import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  examId: null,
  classId: null,
  className: 'Class 10',
  subjectId: null,
  subjectName: 'Mathematics Standard',
  subjectCode: 'MATH-041',
  examDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
  startTime: '09:00',
  endTime: '12:00',
  maxMarksTheory: 80,
  maxMarksPractical: 0,
  maxMarksInternal: 20,
  passMarksTheory: 27,
  passMarksPractical: 0,
  roomAllocation: 'Hall A, Rooms 301-304'
};

export const ExamSubject = registerModel('ExamSubject', null, defaultSchema);
export default ExamSubject;

