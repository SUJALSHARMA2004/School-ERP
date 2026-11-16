import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  inquiryNumber: 'INQ-2026-001',
  parentName: 'Ramesh Gupta',
  email: 'ramesh.gupta@example.com',
  phone: '+91 98111 55667',
  studentName: 'Vihaan Gupta',
  dob: '2011-04-12',
  gender: 'Male',
  applyingForClass: 'Class 10',
  previousSchool: 'St. Xavier High School',
  source: 'Website Enquiry', // Website Enquiry, Walk-in, Referral, Social Media
  status: 'New', // New, Contacted, Test_Scheduled, Approved, Admitted, Rejected
  entranceTestScore: null, // e.g. 88/100
  interviewRemarks: '',
  rejectionReason: '',
  notes: 'Interested in Science & Robotics curriculum',
  inquiryDate: new Date().toISOString()
};

export const AdmissionInquiry = registerModel('AdmissionInquiry', null, defaultSchema);
export default AdmissionInquiry;

