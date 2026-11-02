import express from 'express';
import { login, getMe, logout, switchDemoRole } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.post('/login', login);
router.post('/switch-demo-role', switchDemoRole);

// Protected routes
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);

export default router;

