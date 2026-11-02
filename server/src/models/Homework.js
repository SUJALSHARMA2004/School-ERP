import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  classId: null,
  className: 'Class 10',
  sectionId: null,
  sectionName: 'A',
  subjectId: null,
  subjectName: 'Mathematics Standard',
  teacherId: null,
  teacherName: 'Rajesh Kulkarni',
  title: 'Quadratic Equations & Discriminant Problem Set',
  description: 'Complete NCERT Chapter 4 Exercise 4.2 & 4.3 questions 1 to 10. Show step-by-step discriminant calculations.',
  assignedDate: new Date().toISOString().split('T')[0],
  dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
  attachmentUrls: ['/uploads/homework/math_exercise_4.pdf'],
  maxMarks: 20,
  status: 'active'
};

export const Homework = registerModel('Homework', null, defaultSchema);
export default Homework;

