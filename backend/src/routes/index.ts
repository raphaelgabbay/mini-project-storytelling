import express, { Request, Response, Router } from 'express';
const router = express.Router();

// Import route modules
import authRoutes from './auth';
import userRoutes from './users';
import storyRoutes from './stories';

// Mount routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/stories', storyRoutes);

// Health check endpoint
router.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

export default router; 