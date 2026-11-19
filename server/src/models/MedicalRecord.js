import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  studentId: null,
  studentName: 'Aarav Sharma',
  admissionNumber: 'ADM-2026-001',
  className: 'Class 10',
  sectionName: 'A',
  bloodGroup: 'B+ Positive',
  knownAllergies: 'Peanuts, Dust Mites',
  chronicConditions: 'Mild Exercise-Induced Asthma (Inhaler kept in medical box)',
  emergencyContactName: 'Rajesh Sharma (Father)',
  emergencyContactPhone: '+91 98101 23456',
  visitDate: new Date().toISOString(),
  symptoms: 'Sudden headache and mild dizziness after sports period',
  temperatureF: 98.6,
  bloodPressure: '118/78',
  pulseRate: 76,
  treatmentAdministered: 'Paracetamol 500mg given with oral rehydration solution (ORS). Rested in infirmary bed for 45 minutes.',
  nurseName: 'Sister Annam Thomas (RN)',
  dischargedAt: new Date(Date.now() + 3600000).toISOString(),
  parentNotified: true,
  status: 'Resolved' // Under_Observation, Resolved, Referred_to_Hospital
};

export const MedicalRecord = registerModel('MedicalRecord', null, defaultSchema);
export default MedicalRecord;

