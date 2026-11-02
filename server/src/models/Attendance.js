import { registerModel } from '../config/db.js';
import { ATTENDANCE_STATUS } from '../config/constants.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  academicYearId: null,
  type: 'student', // student | staff
  targetId: null, // studentId or employeeId
  classId: null,
  sectionId: null,
  date: new Date().toISOString().split('T')[0],
  status: ATTENDANCE_STATUS.PRESENT,
  checkInTime: null,
  checkOutTime: null,
  periodWise: [],
  remarks: '',
  markedBy: null
};

export const Attendance = registerModel('Attendance', null, defaultSchema);
export default Attendance;

