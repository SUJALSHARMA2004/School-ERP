import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  academicYearId: null,
  academicYearName: '2026-2027',
  examId: null,
  examName: 'Mid-Term Examination 2026',
  studentId: null,
  studentName: '',
  admissionNumber: '',
  rollNumber: '101',
  className: 'Class 10',
  sectionName: 'A',
  scholasticMarks: [],
  totalMarksObtained: 462,
  grandTotalMaxMarks: 500,
  overallPercentage: 92.4,
  overallGrade: 'A1',
  classRank: 2,
  coScholasticGrades: {
    workEducation: 'A',
    artEducation: 'A',
    healthAndPhysicalEducation: 'A',
    discipline: 'A'
  },
  attendanceRecord: {
    totalWorkingDays: 120,
    presentDays: 113,
    percentage: 94.2
  },
  teacherRemarks: 'Outstanding academic rigor, consistent problem solver, and active class participation.',
  principalRemarks: 'Promoted with distinction. Exemplary conduct.',
  qrVerificationCode: '',
  isPublished: true,
  generatedDate: new Date().toISOString()
};

export const ReportCard = registerModel('ReportCard', null, defaultSchema);
export default ReportCard;

