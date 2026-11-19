import express from 'express';
import {
  getTransportRoutes,
  createTransportRoute,
  getLibraryBooks,
  issueLibraryBook,
  returnLibraryBook,
  getInventoryItems,
  addInventoryItem,
  getHostelRooms,
  allocateHostelBed,
  getMedicalVisits,
  recordInfirmaryVisit,
  getVisitorPasses,
  issueVisitorPass,
  checkoutVisitor
} from '../controllers/operationsController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

// Transport
router.get('/transport/routes', getTransportRoutes);
router.post('/transport/routes', createTransportRoute);

// Library
router.get('/library/books', getLibraryBooks);
router.post('/library/issue', issueLibraryBook);
router.post('/library/return', returnLibraryBook);

// Inventory
router.get('/inventory/items', getInventoryItems);
router.post('/inventory/items', addInventoryItem);

// Hostel
router.get('/hostel/rooms', getHostelRooms);
router.post('/hostel/allocate', allocateHostelBed);

// Medical
router.get('/medical/visits', getMedicalVisits);
router.post('/medical/visits', recordInfirmaryVisit);

// Visitors
router.get('/visitors/passes', getVisitorPasses);
router.post('/visitors/issue', issueVisitorPass);
router.post('/visitors/checkout', checkoutVisitor);

export default router;

