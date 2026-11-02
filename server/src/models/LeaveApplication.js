import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  applicantType: 'Student', // Student | Employee
  applicantId: null,
  applicantName: '',
  applicantCode: '', // Roll # or Employee Code
  leaveType: 'Medical', // Medical, Casual, Planned, Duty, Maternity
  startDate: new Date().toISOString().split('T')[0],
  endDate: new Date().toISOString().split('T')[0],
  totalDays: 1,
  reason: 'Viral fever and prescribed medical rest',
  attachmentUrl: null,
  status: 'Pending', // Pending, Approved, Rejected
  approvedBy: null,
  approvedByName: '',
  actionReason: '',
  appliedDate: new Date().toISOString()
};

export const LeaveApplication = registerModel('LeaveApplication', null, defaultSchema);
export default LeaveApplication;

