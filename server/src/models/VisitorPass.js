import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  passNumber: 'GP-2026-1049',
  visitorName: 'Manoj Bajpayee',
  visitorPhone: '+91 98450 12345',
  idProofType: 'Aadhaar Card / Driving License',
  idProofNumber: 'XXXX-XXXX-9821',
  purposeOfVisit: 'Parent Teacher Consultation / Document Collection', // Parent Consultation, Vendor / Delivery, Guest / Inspector, Administrative Meeting, Early Student Pickup
  personToMeet: 'Principal Dr. Manisha Mathur',
  departmentToVisit: 'Administration / Academic Wing',
  studentToPickup: null, // If early student checkout
  checkInTime: new Date().toISOString(),
  checkOutTime: null,
  gateNumber: 'Main Gate 1',
  securityOfficerName: 'Havildar Ranveer Singh',
  qrCodeData: 'GP-2026-1049:VERIFIED:MAIN_GATE',
  status: 'Checked_In' // Checked_In, Checked_Out, Denied
};

export const VisitorPass = registerModel('VisitorPass', null, defaultSchema);
export default VisitorPass;

