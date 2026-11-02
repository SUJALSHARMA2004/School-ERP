import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  classId: null,
  sectionName: 'A',
  roomNumber: 'Room 204',
  maxCapacity: 40,
  classTeacherId: null,
  status: 'active'
};

export const Section = registerModel('Section', null, defaultSchema);
export default Section;

