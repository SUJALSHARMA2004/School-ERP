import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  itemCode: 'INV-LAB-CHM-01',
  itemName: 'Borosilicate Glass Beakers (250ml)',
  category: 'Science Laboratory Gear', // Science Laboratory Gear, Stationery & Books, Sports & Athletics, IT & Electronics, Uniforms, Facilities Maintenance
  unitOfMeasure: 'Box of 12',
  quantityInStock: 48,
  minSafetyThreshold: 15,
  unitPrice: 1200,
  vendorName: 'Borosil Scientific Supplies Ltd.',
  storageLocation: 'Central Science Store - Cupboard 3',
  status: 'In_Stock' // In_Stock, Low_Stock, Out_of_Stock
};

export const InventoryItem = registerModel('InventoryItem', null, defaultSchema);
export default InventoryItem;

