import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  homeworkId: null,
  studentId: null,
  studentName: 'Aarav Sharma',
  rollNumber: '101',
  submissionDate: new Date().toISOString(),
  submissionUrls: ['/uploads/submissions/aarav_math_hw.pdf'],
  studentNotes: 'Completed all 10 problems with discriminant proofs.',
  status: 'Submitted', // Submitted, Evaluated, Late, Resubmit_Requested
  marksObtained: null,
  teacherFeedback: '',
  evaluatedAt: null,
  evaluatedBy: null
};

export const HomeworkSubmission = registerModel('HomeworkSubmission', null, defaultSchema);
export default HomeworkSubmission;

