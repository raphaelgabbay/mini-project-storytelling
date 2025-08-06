import express from 'express';
import authController from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// POST /auth/register
router.post('/register', authController.register);

// POST /auth/login
router.post('/login', authController.login);

// POST /auth/logout
router.post('/logout', authenticateToken, authController.logout);

// GET /auth/me - Get current user info
router.get('/me', authenticateToken, authController.getCurrentUser);

// POST /auth/refresh - Refresh access token
router.post('/refresh', authController.refreshToken);

export default router; 