import { Request, Response } from 'express';
import UserModel from '../models/userModel';
import StoryModel from '../models/storyModel';
import { validateUserUpdate } from '../helpers/validation';

const userController = {
  // Get all users (admin only)
  async getAllUsers(req: Request, res: Response): Promise<void> {
    try {
      const users = await UserModel.findAll();
      res.json({
        users: users.map(user => ({
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          createdAt: user.created_at
        }))
      });
    } catch (error) {
      console.error('Get all users error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  // Get user by ID
  async getUserById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const user = await UserModel.findById(parseInt(id));
      
      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json({
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          createdAt: user.created_at
        }
      });
    } catch (error) {
      console.error('Get user by ID error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  // Update user
  async updateUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { error } = validateUserUpdate(req.body);
      
      if (error) {
        res.status(400).json({ error: error.details[0].message });
        return;
      }

      // Check if user exists
      const existingUser = await UserModel.findById(parseInt(id));
      if (!existingUser) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      // Check if user is updating their own profile or is admin
      if (req.user && req.user.id !== parseInt(id) && req.user.role !== 'admin') {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      const updateData = { ...req.body };
      
      // Remove sensitive fields that shouldn't be updated directly
      delete updateData.password;
      delete updateData.role;

      const updatedUser = await UserModel.update(parseInt(id), updateData);
      
      if (!updatedUser) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json({
        message: 'User updated successfully',
        user: {
          id: updatedUser.id,
          username: updatedUser.username,
          email: updatedUser.email,
          role: updatedUser.role,
          updatedAt: updatedUser.updated_at
        }
      });
    } catch (error) {
      console.error('Update user error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  // Delete user
  async deleteUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      // Check if user exists
      const existingUser = await UserModel.findById(parseInt(id));
      if (!existingUser) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      // Check if user is deleting their own account or is admin
      if (req.user && req.user.id !== parseInt(id) && req.user.role !== 'admin') {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      await UserModel.delete(parseInt(id));
      
      res.json({ message: 'User deleted successfully' });
    } catch (error) {
      console.error('Delete user error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  // Get user's stories
  async getUserStories(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { page = 1, limit = 10 } = req.query;

      // Check if user exists
      const user = await UserModel.findById(parseInt(id));
      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      const stories = await StoryModel.findByUserId(parseInt(id), {
        page: parseInt(page as string),
        limit: parseInt(limit as string)
      });

      res.json({
        stories: stories.map(story => ({
          id: story.id,
          title: story.title,
          content: story.content,
          author: {
            id: story.author_id,
            username: story.author_username
          },
          likes: story.likes,
          comments: story.comments,
          createdAt: story.created_at,
          updatedAt: story.updated_at
        })),
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total: stories.length
        }
      });
    } catch (error) {
      console.error('Get user stories error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
};

export default userController; 