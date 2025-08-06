import { Request, Response } from 'express';
import StoryModel from '../models/storyModel';
import CommentModel from '../models/commentModel';
import { validateStory, validateComment } from '../helpers/validation';

const storyController = {
  // Get all stories
  async getAllStories(req: Request, res: Response): Promise<void> {
    try {
      const { page = 1, limit = 10, search, author } = req.query;
      
      const filters: { search?: string; author?: string } = {};
      if (search) filters.search = search as string;
      if (author) filters.author = author as string;

      const stories = await StoryModel.findAll({
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        filters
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
      console.error('Get all stories error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  // Get story by ID
  async getStoryById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const story = await StoryModel.findById(parseInt(id));
      
      if (!story) {
        res.status(404).json({ error: 'Story not found' });
        return;
      }

      res.json({
        story: {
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
        }
      });
    } catch (error) {
      console.error('Get story by ID error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  // Create new story
  async createStory(req: Request, res: Response): Promise<void> {
    try {
      const { error } = validateStory(req.body);
      if (error) {
        res.status(400).json({ error: error.details[0].message });
        return;
      }

      const { title, content } = req.body;
      const authorId = req.user!.id;

      const story = await StoryModel.create({
        title,
        content,
        author_id: authorId
      });

      res.status(201).json({
        message: 'Story created successfully',
        story: {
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
        }
      });
    } catch (error) {
      console.error('Create story error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  // Update story
  async updateStory(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { error } = validateStory(req.body);
      
      if (error) {
        res.status(400).json({ error: error.details[0].message });
        return;
      }

      const story = await StoryModel.findById(parseInt(id));
      if (!story) {
        res.status(404).json({ error: 'Story not found' });
        return;
      }

      // Check if user is the author or admin
      if (story.author_id !== req.user!.id && req.user!.role !== 'admin') {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      const { title, content } = req.body;
      const updatedStory = await StoryModel.update(parseInt(id), { title, content });

      if (!updatedStory) {
        res.status(404).json({ error: 'Story not found' });
        return;
      }

      res.json({
        message: 'Story updated successfully',
        story: {
          id: updatedStory.id,
          title: updatedStory.title,
          content: updatedStory.content,
          author: {
            id: updatedStory.author_id,
            username: updatedStory.author_username
          },
          likes: updatedStory.likes,
          comments: updatedStory.comments,
          createdAt: updatedStory.created_at,
          updatedAt: updatedStory.updated_at
        }
      });
    } catch (error) {
      console.error('Update story error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  // Delete story
  async deleteStory(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const story = await StoryModel.findById(parseInt(id));
      if (!story) {
        res.status(404).json({ error: 'Story not found' });
        return;
      }

      // Check if user is the author or admin
      if (story.author_id !== req.user!.id && req.user!.role !== 'admin') {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      await StoryModel.delete(parseInt(id));
      
      res.json({ message: 'Story deleted successfully' });
    } catch (error) {
      console.error('Delete story error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  // Toggle like on story
  async toggleLike(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const story = await StoryModel.findById(parseInt(id));
      if (!story) {
        res.status(404).json({ error: 'Story not found' });
        return;
      }

      // Check if user already liked the story
      const existingLike = await StoryModel.checkLike(parseInt(id), userId);
      
      if (existingLike) {
        // Unlike the story
        await StoryModel.removeLike(parseInt(id), userId);
        res.json({ message: 'Story unliked successfully' });
      } else {
        // Like the story
        await StoryModel.addLike(parseInt(id), userId);
        res.json({ message: 'Story liked successfully' });
      }
    } catch (error) {
      console.error('Toggle like error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  // Get story comments
  async getStoryComments(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { page = 1, limit = 10 } = req.query;

      const story = await StoryModel.findById(parseInt(id));
      if (!story) {
        res.status(404).json({ error: 'Story not found' });
        return;
      }

      const comments = await CommentModel.findByStoryId(parseInt(id), {
        page: parseInt(page as string),
        limit: parseInt(limit as string)
      });

      res.json({
        comments: comments.map(comment => ({
          id: comment.id,
          content: comment.content,
          author: {
            id: comment.author_id,
            username: comment.author_username
          },
          createdAt: comment.created_at,
          updatedAt: comment.updated_at
        })),
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total: comments.length
        }
      });
    } catch (error) {
      console.error('Get story comments error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  // Add comment to story
  async addComment(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { error } = validateComment(req.body);
      
      if (error) {
        res.status(400).json({ error: error.details[0].message });
        return;
      }

      const story = await StoryModel.findById(parseInt(id));
      if (!story) {
        res.status(404).json({ error: 'Story not found' });
        return;
      }

      const { content } = req.body;
      const authorId = req.user!.id;

      const comment = await CommentModel.create({
        content,
        story_id: parseInt(id),
        author_id: authorId
      });

      res.status(201).json({
        message: 'Comment added successfully',
        comment: {
          id: comment.id,
          content: comment.content,
          author: {
            id: comment.author_id,
            username: comment.author_username
          },
          createdAt: comment.created_at,
          updatedAt: comment.updated_at
        }
      });
    } catch (error) {
      console.error('Add comment error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
};

export default storyController; 