import express from 'express';
import { login, getMe, logout, switchDemoRole } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/rbacMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

// Public routes
router.post('/login', login);

// Protected routes
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);
router.post('/switch-demo-role', protect, authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_OWNER), switchDemoRole);

export default router;

