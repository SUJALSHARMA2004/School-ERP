import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  studentId: null,
  studentName: '',
  requestedBy: null, // parent userId or student userId
  certificateType: 'Bonafide_Certificate', // Bonafide_Certificate, Transfer_Certificate, Character_Certificate, Fee_Certificate
  purpose: 'Passport Application',
  status: 'Pending', // Pending, Approved, Issued, Rejected
  issuedDate: null,
  downloadUrl: null,
  rejectionReason: '',
  requestDate: new Date().toISOString()
};

export const CertificateRequest = registerModel('CertificateRequest', null, defaultSchema);
export default CertificateRequest;

