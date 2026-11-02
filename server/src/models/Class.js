import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  className: 'Class 10',
  classNumeric: 10,
  stream: 'General', // Science, Commerce, Arts, General
  status: 'active'
};

export const ClassModel = registerModel('Class', null, defaultSchema);
export default ClassModel;

