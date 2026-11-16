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

router.get('/inquiries', authorize(ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.ADMISSION_OFFICER, ROLES.ADMIN_STAFF), getInquiries);

router.post('/inquiries', authorize(ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.ADMISSION_OFFICER, ROLES.ADMIN_STAFF, ROLES.RECEPTIONIST), createInquiry);

router.patch('/inquiries/:id', authorize(ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.ADMISSION_OFFICER), updateInquiryStatus);

router.post('/inquiries/:id/convert', authorize(ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.ADMISSION_OFFICER), convertInquiryToAdmission);

router.get('/stats', authorize(ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.ADMISSION_OFFICER), getAdmissionFunnelStats);

export default router;

