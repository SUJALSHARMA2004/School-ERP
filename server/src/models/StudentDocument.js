import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  studentId: null,
  documentType: 'Birth_Certificate', // Birth_Certificate, Transfer_Certificate, Marksheet_Prev, Aadhar_Card, Character_Cert, Medical_Doc
  documentName: 'Aadhar Card - Student Copy',
  fileUrl: '/uploads/documents/sample_doc.pdf',
  fileType: 'application/pdf', // application/pdf, image/jpeg, image/png
  fileSize: 245000,
  verificationStatus: 'Approved', // Pending, Approved, Rejected, Expired
  verifiedBy: null,
  verifiedByName: 'Admin Staff',
  verifiedAt: new Date().toISOString(),
  rejectionReason: '',
  expiryDate: null,
  isConfidential: false
};

export const StudentDocument = registerModel('StudentDocument', null, defaultSchema);
export default StudentDocument;

