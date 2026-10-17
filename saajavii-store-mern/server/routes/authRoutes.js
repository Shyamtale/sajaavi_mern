import express from 'express';
import { protect, adminOnly } from '../middleware/auth.js';
import * as authController from '../controllers/authController.js';

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/google', authController.googleLogin);
router.post('/logout', authController.logout);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password/:token', authController.resetPassword);

// Protect all routes after this middleware
router.use(protect);

router.get('/me', authController.getMe);
router.put('/profile', authController.updateProfile);

// Restrict all routes after this middleware to admin only
router.use(adminOnly);

router.get('/users', authController.getAllUsers);

export default router;
