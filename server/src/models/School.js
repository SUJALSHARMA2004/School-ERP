import { registerModel } from '../config/db.js';
import { BOARDS } from '../config/constants.js';

const defaultSchema = {
  name: 'Career Convent High School Garhi',
  code: 'CCHS-GARHI',
  board: BOARDS.MPBSE,
  affiliationNumber: '2026/10293',
  logoUrl: '/assets/school-logo.png',
  sealUrl: '/assets/school-seal.png',
  address: {
    street: 'Main Road, Garhi',
    city: 'Garhi',
    state: 'Madhya Pradesh',
    pincode: '471515',
    country: 'India'
  },
  contact: {
    phone: '+91 99000 11223',
    email: 'careerconventgarhi@gmail.com',
    website: 'https://careerconventgarhi.in'
  },
  currency: 'INR',
  currencySymbol: '₹',
  academicYearStartMonth: 4, // April for MP Board
  settings: {
    allowOnlineFeePayment: true,
    sendWhatsappAlerts: true,
    requireTwoFactorForAdmins: false,
    autoGenerateAdmissionNumber: true,
    admissionNumberPrefix: 'ADM2026',
    enableMultiBranch: true,
    themePrimaryColor: '#4f46e5'
  },
  modulesEnabled: {
    admissions: true,
    attendance: true,
    examinations: true,
    fees: true,
    lms: true,
    transport: true,
    library: true,
    hostel: true,
    medical: true,
    aiAssistant: true,
    hrPayroll: true
  },
  status: 'active'
};

export const School = registerModel('School', null, defaultSchema);
export default School;

