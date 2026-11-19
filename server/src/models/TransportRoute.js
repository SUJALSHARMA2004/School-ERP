import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  routeName: 'Route 4 - South Extension & Malviya Nagar',
  vehicleNumber: 'DL-01-AB-4920',
  vehicleModel: 'Tata Starbus 42-Seater',
  seatingCapacity: 42,
  driverName: 'Ram Singh Yadav',
  driverPhone: '+91 98111 23456',
  driverLicenseNumber: 'DL-042011009218',
  conductorName: 'Suraj Pal',
  conductorPhone: '+91 98111 23457',
  gpsDeviceImei: '864201049281029',
  gpsStatus: 'Live (Active Tracking)',
  speedLimitKmph: 45,
  stops: [
    { stopName: 'Hauz Khas Metro Gate 2', morningPickupTime: '07:15', afternoonDropTime: '02:30', feePerMonth: 2200 },
    { stopName: 'Malviya Nagar Market', morningPickupTime: '07:30', afternoonDropTime: '02:45', feePerMonth: 2000 },
    { stopName: 'Saket City Hospital', morningPickupTime: '07:45', afternoonDropTime: '03:00', feePerMonth: 1800 },
    { stopName: 'Pushp Vihar Sector 4', morningPickupTime: '08:00', afternoonDropTime: '03:15', feePerMonth: 1500 }
  ],
  allocatedStudentsCount: 28,
  insuranceExpiryDate: '2027-04-30',
  fitnessExpiryDate: '2027-02-15',
  status: 'active'
};

export const TransportRoute = registerModel('TransportRoute', null, defaultSchema);
export default TransportRoute;

