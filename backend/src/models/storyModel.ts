import db from '../db/connection';
import type { Story, StoryWithStats } from '../../../types';

interface StoryCreateData {
  title: string;
  content: string;
  author_id: number;
}

interface StoryUpdateData {
  title?: string;
  content?: string;
}

interface FindAllOptions {
  page?: number;
  limit?: number;
  filters?: {
    search?: string;
    author?: string;
  };
}

interface StoryStats {
  total_likes: number;
  total_comments: number;
}

const StoryModel = {
  // Create a new story
  async create(storyData: StoryCreateData): Promise<StoryWithStats> {
    const { title, content, author_id } = storyData;
    
    const query = `
      INSERT INTO stories (title, content, author_id, created_at, updated_at)
      VALUES ($1, $2, $3, NOW(), NOW())
      RETURNING *
    `;
    
    const values = [title, content, author_id];
    const result = await db.query(query, values);
    return result.rows[0];
  },

  // Find story by ID with author info
  async findById(id: number): Promise<StoryWithStats | null> {
    const query = `
      SELECT 
        s.*,
        u.username as author_username,
        COUNT(DISTINCT l.id) as likes,
        COUNT(DISTINCT c.id) as comments
      FROM stories s
      LEFT JOIN users u ON s.author_id = u.id
      LEFT JOIN story_likes l ON s.id = l.story_id
      LEFT JOIN comments c ON s.id = c.story_id
      WHERE s.id = $1
      GROUP BY s.id, u.username
    `;
    
    const result = await db.query(query, [id]);
    return result.rows[0] || null;
  },

  // Get all stories with pagination and filters
  async findAll(options: FindAllOptions = {}): Promise<StoryWithStats[]> {
    const { page = 1, limit = 10, filters = {} } = options;
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT 
        s.*,
        u.username as author_username,
        COUNT(DISTINCT l.id) as likes,
        COUNT(DISTINCT c.id) as comments
      FROM stories s
      LEFT JOIN users u ON s.author_id = u.id
      LEFT JOIN story_likes l ON s.id = l.story_id
      LEFT JOIN comments c ON s.id = c.story_id
    `;
    
    let values: any[] = [];
    let paramCount = 0;
    const conditions: string[] = [];

    // Add search filter
    if (filters.search) {
      paramCount++;
      conditions.push(`(s.title ILIKE $${paramCount} OR s.content ILIKE $${paramCount})`);
      values.push(`%${filters.search}%`);
    }

    // Add author filter
    if (filters.author) {
      paramCount++;
      conditions.push(`u.username ILIKE $${paramCount}`);
      values.push(`%${filters.author}%`);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ` GROUP BY s.id, u.username ORDER BY s.created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    values.push(limit, offset);

    const result = await db.query(query, values);
    return result.rows;
  },

  // Get stories by user ID
  async findByUserId(userId: number, options: { page?: number; limit?: number } = {}): Promise<StoryWithStats[]> {
    const { page = 1, limit = 10 } = options;
    const offset = (page - 1) * limit;
    
    const query = `
      SELECT 
        s.*,
        u.username as author_username,
        COUNT(DISTINCT l.id) as likes,
        COUNT(DISTINCT c.id) as comments
      FROM stories s
      LEFT JOIN users u ON s.author_id = u.id
      LEFT JOIN story_likes l ON s.id = l.story_id
      LEFT JOIN comments c ON s.id = c.story_id
      WHERE s.author_id = $1
      GROUP BY s.id, u.username
      ORDER BY s.created_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    const result = await db.query(query, [userId, limit, offset]);
    return result.rows;
  },

  // Update story
  async update(id: number, updateData: StoryUpdateData): Promise<StoryWithStats | null> {
    const fields = Object.keys(updateData);
    const values = Object.values(updateData);
    
    if (fields.length === 0) {
      return await this.findById(id);
    }

    const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');
    const query = `
      UPDATE stories 
      SET ${setClause}, updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `;
    
    const result = await db.query(query, [id, ...values]);
    return result.rows[0];
  },

  // Delete story
  async delete(id: number): Promise<Story | null> {
    const query = 'DELETE FROM stories WHERE id = $1 RETURNING *';
    const result = await db.query(query, [id]);
    return result.rows[0];
  },

  // Add like to story
  async addLike(storyId: number, userId: number): Promise<any> {
    // Check if like already exists
    const existingLike = await this.checkLike(storyId, userId);
    if (existingLike) {
      throw new Error('User already liked this story');
    }

    const query = `
      INSERT INTO story_likes (story_id, user_id, created_at)
      VALUES ($1, $2, NOW())
      RETURNING *
    `;
    
    const result = await db.query(query, [storyId, userId]);
    return result.rows[0];
  },

  // Remove like from story
  async removeLike(storyId: number, userId: number): Promise<any> {
    const query = `
      DELETE FROM story_likes 
      WHERE story_id = $1 AND user_id = $2
      RETURNING *
    `;
    
    const result = await db.query(query, [storyId, userId]);
    return result.rows[0];
  },

  // Check if user liked story
  async checkLike(storyId: number, userId: number): Promise<any> {
    const query = `
      SELECT * FROM story_likes 
      WHERE story_id = $1 AND user_id = $2
    `;
    
    const result = await db.query(query, [storyId, userId]);
    return result.rows[0] || null;
  },

  // Get story statistics
  async getStoryStats(storyId: number): Promise<StoryStats> {
    const query = `
      SELECT 
        COUNT(DISTINCT l.id) as total_likes,
        COUNT(DISTINCT c.id) as total_comments
      FROM stories s
      LEFT JOIN story_likes l ON s.id = l.story_id
      LEFT JOIN comments c ON s.id = c.story_id
      WHERE s.id = $1
      GROUP BY s.id
    `;
    
    const result = await db.query(query, [storyId]);
    return result.rows[0] || {
      total_likes: 0,
      total_comments: 0
    };
  },

  // Check if story exists
  async exists(id: number): Promise<boolean> {
    const query = 'SELECT EXISTS(SELECT 1 FROM stories WHERE id = $1)';
    const result = await db.query(query, [id]);
    return result.rows[0].exists;
  },

  // Get trending stories (most liked in recent time)
  async getTrendingStories(limit: number = 10): Promise<StoryWithStats[]> {
    const query = `
      SELECT 
        s.*,
        u.username as author_username,
        COUNT(DISTINCT l.id) as likes,
        COUNT(DISTINCT c.id) as comments
      FROM stories s
      LEFT JOIN users u ON s.author_id = u.id
      LEFT JOIN story_likes l ON s.id = l.story_id
      LEFT JOIN comments c ON s.id = c.story_id
      WHERE s.created_at >= NOW() - INTERVAL '7 days'
      GROUP BY s.id, u.username
      ORDER BY likes DESC, s.created_at DESC
      LIMIT $1
    `;
    
    const result = await db.query(query, [limit]);
    return result.rows;
  }
};

export default StoryModel; 