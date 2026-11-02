import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  title: 'Annual Sports Meet & Parent-Teacher Interaction',
  content: 'The Annual Sports Meet will be hosted on 15th November. All parents are cordially invited.',
  targetAudience: 'All', // All, Teachers, Students, Parents, Staff
  priority: 'Normal', // Normal, High, Urgent
  publishDate: new Date().toISOString(),
  expiryDate: null,
  isEmergency: false,
  createdBy: null
};

export const Notice = registerModel('Notice', null, defaultSchema);
export default Notice;

