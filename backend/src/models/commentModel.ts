import db from '../db/connection';
import type { Comment, CommentWithAuthor, CommentWithStory } from '../../../types';

interface CommentCreateData {
  content: string;
  story_id: number;
  author_id: number;
}

interface CommentUpdateData {
  content?: string;
}

interface FindOptions {
  page?: number;
  limit?: number;
}

interface CommentStats {
  total_comments: number;
  stories_commented_on: number;
}

const CommentModel = {
  // Create a new comment
  async create(commentData: CommentCreateData): Promise<CommentWithAuthor> {
    const { content, story_id, author_id } = commentData;
    
    const query = `
      INSERT INTO comments (content, story_id, author_id, created_at, updated_at)
      VALUES ($1, $2, $3, NOW(), NOW())
      RETURNING *
    `;
    
    const values = [content, story_id, author_id];
    const result = await db.query(query, values);
    return result.rows[0];
  },

  // Find comment by ID with author info
  async findById(id: number): Promise<CommentWithAuthor | null> {
    const query = `
      SELECT 
        c.*,
        u.username as author_username
      FROM comments c
      LEFT JOIN users u ON c.author_id = u.id
      WHERE c.id = $1
    `;
    
    const result = await db.query(query, [id]);
    return result.rows[0] || null;
  },

  // Get comments by story ID with pagination
  async findByStoryId(storyId: number, options: FindOptions = {}): Promise<CommentWithAuthor[]> {
    const { page = 1, limit = 10 } = options;
    const offset = (page - 1) * limit;
    
    const query = `
      SELECT 
        c.*,
        u.username as author_username
      FROM comments c
      LEFT JOIN users u ON c.author_id = u.id
      WHERE c.story_id = $1
      ORDER BY c.created_at ASC
      LIMIT $2 OFFSET $3
    `;
    
    const result = await db.query(query, [storyId, limit, offset]);
    return result.rows;
  },

  // Get comments by user ID
  async findByUserId(userId: number, options: FindOptions = {}): Promise<CommentWithStory[]> {
    const { page = 1, limit = 10 } = options;
    const offset = (page - 1) * limit;
    
    const query = `
      SELECT 
        c.*,
        u.username as author_username,
        s.title as story_title
      FROM comments c
      LEFT JOIN users u ON c.author_id = u.id
      LEFT JOIN stories s ON c.story_id = s.id
      WHERE c.author_id = $1
      ORDER BY c.created_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    const result = await db.query(query, [userId, limit, offset]);
    return result.rows;
  },

  // Update comment
  async update(id: number, updateData: CommentUpdateData): Promise<CommentWithAuthor | null> {
    const fields = Object.keys(updateData);
    const values = Object.values(updateData);
    
    if (fields.length === 0) {
      return await this.findById(id);
    }

    const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');
    const query = `
      UPDATE comments 
      SET ${setClause}, updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `;
    
    const result = await db.query(query, [id, ...values]);
    return result.rows[0];
  },

  // Delete comment
  async delete(id: number): Promise<CommentWithAuthor | null> {
    const query = 'DELETE FROM comments WHERE id = $1 RETURNING *';
    const result = await db.query(query, [id]);
    return result.rows[0];
  },

  // Get comment count for a story
  async getCommentCount(storyId: number): Promise<number> {
    const query = 'SELECT COUNT(*) as count FROM comments WHERE story_id = $1';
    const result = await db.query(query, [storyId]);
    return parseInt(result.rows[0].count);
  },

  // Check if comment exists
  async exists(id: number): Promise<boolean> {
    const query = 'SELECT EXISTS(SELECT 1 FROM comments WHERE id = $1)';
    const result = await db.query(query, [id]);
    return result.rows[0].exists;
  },

  // Check if user is comment author
  async isAuthor(commentId: number, userId: number): Promise<boolean> {
    const query = 'SELECT author_id FROM comments WHERE id = $1';
    const result = await db.query(query, [commentId]);
    if (result.rows.length === 0) {
      return false;
    }
    return result.rows[0].author_id === userId;
  },

  // Get recent comments
  async getRecentComments(limit: number = 10): Promise<CommentWithStory[]> {
    const query = `
      SELECT 
        c.*,
        u.username as author_username,
        s.title as story_title,
        s.id as story_id
      FROM comments c
      LEFT JOIN users u ON c.author_id = u.id
      LEFT JOIN stories s ON c.story_id = s.id
      ORDER BY c.created_at DESC
      LIMIT $1
    `;
    
    const result = await db.query(query, [limit]);
    return result.rows;
  },

  // Get comment statistics for a user
  async getUserCommentStats(userId: number): Promise<CommentStats> {
    const query = `
      SELECT 
        COUNT(*) as total_comments,
        COUNT(DISTINCT story_id) as stories_commented_on
      FROM comments 
      WHERE author_id = $1
    `;
    
    const result = await db.query(query, [userId]);
    return result.rows[0] || {
      total_comments: 0,
      stories_commented_on: 0
    };
  }
};

export default CommentModel; 