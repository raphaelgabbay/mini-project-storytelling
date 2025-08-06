import express from 'express';
import storyController from '../controllers/storyController';
import { authenticateToken, authorizeOwnership } from '../middleware/auth';
import StoryModel from '../models/storyModel';

const router = express.Router();

// GET /stories - Get all stories
router.get('/', storyController.getAllStories);

// GET /stories/:id - Get story by ID
router.get('/:id', storyController.getStoryById);

// POST /stories - Create new story
router.post('/', authenticateToken, storyController.createStory);

// PUT /stories/:id - Update story
router.put('/:id', authenticateToken, authorizeOwnership(StoryModel), storyController.updateStory);

// DELETE /stories/:id - Delete story
router.delete('/:id', authenticateToken, authorizeOwnership(StoryModel), storyController.deleteStory);

// POST /stories/:id/like - Like/unlike story
router.post('/:id/like', authenticateToken, storyController.toggleLike);

export default router; 