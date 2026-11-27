import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  userId: null,
  admissionNumber: 'ADM-2026-001',
  rollNumber: '1',
  currentClassId: null,
  currentSectionId: null,
  currentAcademicYearId: null,
  firstName: 'Aarav',
  middleName: '',
  lastName: 'Sharma',
  dob: '2010-05-15',
  gender: 'Male', // Male, Female, Other
  bloodGroup: 'B+',
  category: 'General', // General, OBC, SC, ST, EWS
  religion: 'Hindu',
  nationality: 'Indian',
  motherTongue: 'Hindi',
  aadharNumber: 'XXXX-XXXX-1234',
  address: {
    residential: 'Ward No. 4, Near Bus Stand, Garhi',
    city: 'Garhi',
    state: 'Madhya Pradesh',
    pincode: '471001'
  },
  emergencyContact: {
    contactPerson: 'Rajesh Sharma',
    relationship: 'Father',
    phone: '+91 98765 43210'
  },
  admissionDate: '2026-04-01',
  status: 'active', // active, suspended, alumni, transferred
  profilePhoto: '/assets/avatars/student1.jpg'
};

export const Student = registerModel('Student', null, defaultSchema);
export default Student;

