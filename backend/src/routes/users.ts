import express from 'express';
import userController from '../controllers/userController';
import { authenticateToken, authorizeRole } from '../middleware/auth';

const router = express.Router();

// GET /users - Get all users (admin only)
router.get('/', authenticateToken, authorizeRole('admin'), userController.getAllUsers);

// GET /users/:id - Get user by ID
router.get('/:id', userController.getUserById);

// PUT /users/:id - Update user
router.put('/:id', authenticateToken, userController.updateUser);

// DELETE /users/:id - Delete user (admin only)
router.delete('/:id', authenticateToken, authorizeRole('admin'), userController.deleteUser);

export default router; 