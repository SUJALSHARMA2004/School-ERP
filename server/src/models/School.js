import { registerModel } from '../config/db.js';
import { BOARDS } from '../config/constants.js';

const defaultSchema = {
  name: 'Delhi Public International School',
  code: 'DPIS-MAIN',
  board: BOARDS.CBSE,
  affiliationNumber: 'CBSE/AFF/2026/10293',
  logoUrl: '/assets/school-logo.svg',
  sealUrl: '/assets/school-seal.png',
  address: {
    street: 'Sector 14, Institutional Area',
    city: 'New Delhi',
    state: 'Delhi',
    pincode: '110001',
    country: 'India'
  },
  contact: {
    phone: '+91 11 4982 0000',
    email: 'info@delhipublic.edu.in',
    website: 'https://delhipublic.edu.in'
  },
  currency: 'INR',
  currencySymbol: '₹',
  academicYearStartMonth: 4, // April for CBSE/ICSE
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

