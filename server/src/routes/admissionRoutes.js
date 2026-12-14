import express from 'express';
import {
  getInquiries,
  createInquiry,
  updateInquiryStatus,
  convertInquiryToAdmission,
  getAdmissionFunnelStats
} from '../controllers/admissionController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/rbacMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

router.use(protect);

router.get('/inquiries', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.ADMISSION_OFFICER, ROLES.ADMIN_STAFF, ROLES.RECEPTIONIST), getInquiries);

router.post('/inquiries', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.ADMISSION_OFFICER, ROLES.ADMIN_STAFF, ROLES.RECEPTIONIST), createInquiry);

router.patch('/inquiries/:id', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.ADMISSION_OFFICER, ROLES.ADMIN_STAFF), updateInquiryStatus);

router.post('/inquiries/:id/convert', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.ADMISSION_OFFICER, ROLES.ADMIN_STAFF), convertInquiryToAdmission);

router.get('/stats', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.ADMISSION_OFFICER, ROLES.ADMIN_STAFF, ROLES.RECEPTIONIST), getAdmissionFunnelStats);

export default router;

