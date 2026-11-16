import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  academicYear: '2026-2027',
  className: 'Class 10',
  sectionName: 'A',
  dayOfWeek: 'Monday', // Monday, Tuesday, Wednesday, Thursday, Friday, Saturday
  periodNumber: 1, // 1 to 6
  startTime: '08:30',
  endTime: '09:15',
  subjectId: null,
  subjectName: 'Mathematics Standard',
  teacherId: null,
  teacherName: 'Rajesh Kulkarni',
  teacherCode: 'EMP-T-042',
  roomNumber: 'Room 204',
  isBreak: false,
  substituteTeacherId: null,
  substituteTeacherName: null,
  status: 'active'
};

export const TimetableSlot = registerModel('TimetableSlot', null, defaultSchema);
export default TimetableSlot;

