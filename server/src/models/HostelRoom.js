import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  blockName: 'Tagore Block (Senior Boys)',
  roomNumber: 'B-204',
  floor: 2,
  roomType: 'Triple Sharing', // Single, Double Sharing, Triple Sharing, Dormitory
  isAirConditioned: true,
  totalBeds: 3,
  occupiedBeds: 2,
  feePerTerm: 45000,
  wardenName: 'Col. Virender Rathore (Retd.)',
  wardenPhone: '+91 98333 44001',
  residents: [
    { studentId: null, studentName: 'Aarav Sharma', admissionNumber: 'ADM-2026-001', bedNumber: 'Bed 1', checkInDate: '2026-07-01' },
    { studentId: null, studentName: 'Rohan Mehra', admissionNumber: 'ADM-2026-018', bedNumber: 'Bed 2', checkInDate: '2026-07-01' }
  ],
  status: 'Partially_Occupied' // Vacant, Partially_Occupied, Fully_Occupied, Maintenance
};

export const HostelRoom = registerModel('HostelRoom', null, defaultSchema);
export default HostelRoom;

