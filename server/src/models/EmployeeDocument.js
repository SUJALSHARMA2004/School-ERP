import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  employeeId: null,
  documentType: 'Resume', // Resume, Degree_Certificate, Experience_Certificate, Appointment_Letter, Aadhar_PAN, Agreement
  documentName: 'Post Graduate Degree Certificate',
  fileUrl: '/uploads/documents/sample_degree.pdf',
  fileType: 'application/pdf',
  fileSize: 312000,
  verificationStatus: 'Approved', // Pending, Approved, Rejected
  verifiedBy: null,
  verifiedAt: new Date().toISOString(),
  rejectionReason: ''
};

export const EmployeeDocument = registerModel('EmployeeDocument', null, defaultSchema);
export default EmployeeDocument;

