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
import { authorize } from '../middleware/rbacMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

router.use(protect);

// Transport
router.get('/transport/routes', getTransportRoutes);
router.post('/transport/routes', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.TRANSPORT_MANAGER, ROLES.ADMIN_STAFF), createTransportRoute);

// Library
router.get('/library/books', getLibraryBooks);
router.post('/library/issue', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.LIBRARIAN), issueLibraryBook);
router.post('/library/return', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.LIBRARIAN), returnLibraryBook);

// Inventory
router.get('/inventory/items', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.INVENTORY_MANAGER, ROLES.ADMIN_STAFF), getInventoryItems);
router.post('/inventory/items', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.INVENTORY_MANAGER, ROLES.ADMIN_STAFF), addInventoryItem);

// Hostel
router.get('/hostel/rooms', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.HOSTEL_WARDEN, ROLES.ADMIN_STAFF), getHostelRooms);
router.post('/hostel/allocate', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.HOSTEL_WARDEN), allocateHostelBed);

// Medical
router.get('/medical/visits', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.SCHOOL_NURSE, ROLES.HOSTEL_WARDEN), getMedicalVisits);
router.post('/medical/visits', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.SCHOOL_NURSE), recordInfirmaryVisit);

// Visitors
router.get('/visitors/passes', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.RECEPTIONIST, ROLES.ADMIN_STAFF), getVisitorPasses);
router.post('/visitors/issue', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.RECEPTIONIST, ROLES.ADMIN_STAFF), issueVisitorPass);
router.post('/visitors/checkout', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.RECEPTIONIST, ROLES.ADMIN_STAFF), checkoutVisitor);

export default router;

