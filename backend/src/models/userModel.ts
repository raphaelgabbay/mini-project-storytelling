import db from '../db/connection';
import type { User } from '../../../types';

interface UserCreateData {
  username: string;
  email: string;
  password: string;
  role?: string;
}

interface UserUpdateData {
  username?: string;
  email?: string;
  password?: string;
  role?: string;
}

interface FindAllOptions {
  page?: number;
  limit?: number;
  search?: string;
}

interface UserStats {
  total_stories: number;
  total_likes_received: number;
  total_comments: number;
}

const UserModel = {
  // Create a new user
  async create(userData: UserCreateData): Promise<User> {
    const { username, email, password, role = 'user' } = userData;
    
    const query = `
      INSERT INTO users (username, email, password, role, created_at, updated_at)
      VALUES ($1, $2, $3, $4, NOW(), NOW())
      RETURNING *
    `;
    
    const values = [username, email, password, role];
    const result = await db.query(query, values);
    return result.rows[0];
  },

  // Find user by ID
  async findById(id: number): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rows[0] || null;
  },

  // Find user by email
  async findByEmail(email: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await db.query(query, [email]);
    return result.rows[0] || null;
  },

  // Find user by username
  async findByUsername(username: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE username = $1';
    const result = await db.query(query, [username]);
    return result.rows[0] || null;
  },

  // Get all users with pagination
  async findAll(options: FindAllOptions = {}): Promise<User[]> {
    const { page = 1, limit = 10, search } = options;
    const offset = (page - 1) * limit;
    
    let query = 'SELECT * FROM users';
    let values: any[] = [];
    let paramCount = 0;

    if (search) {
      query += ' WHERE username ILIKE $1 OR email ILIKE $1';
      values.push(`%${search}%`);
      paramCount = 1;
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    values.push(limit, offset);

    const result = await db.query(query, values);
    return result.rows;
  },

  // Update user
  async update(id: number, updateData: UserUpdateData): Promise<User | null> {
    const fields = Object.keys(updateData);
    const values = Object.values(updateData);
    
    if (fields.length === 0) {
      return await this.findById(id);
    }

    const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');
    const query = `
      UPDATE users 
      SET ${setClause}, updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `;
    
    const result = await db.query(query, [id, ...values]);
    return result.rows[0];
  },

  // Delete user
  async delete(id: number): Promise<User | null> {
    const query = 'DELETE FROM users WHERE id = $1 RETURNING *';
    const result = await db.query(query, [id]);
    return result.rows[0];
  },

  // Get user statistics
  async getUserStats(userId: number): Promise<UserStats> {
    const query = `
      SELECT 
        COUNT(DISTINCT s.id) as total_stories,
        COUNT(DISTINCT l.id) as total_likes_received,
        COUNT(DISTINCT c.id) as total_comments
      FROM users u
      LEFT JOIN stories s ON u.id = s.author_id
      LEFT JOIN story_likes l ON s.id = l.story_id
      LEFT JOIN comments c ON u.id = c.author_id
      WHERE u.id = $1
      GROUP BY u.id
    `;
    
    const result = await db.query(query, [userId]);
    return result.rows[0] || {
      total_stories: 0,
      total_likes_received: 0,
      total_comments: 0
    };
  },

  // Check if user exists
  async exists(id: number): Promise<boolean> {
    const query = 'SELECT EXISTS(SELECT 1 FROM users WHERE id = $1)';
    const result = await db.query(query, [id]);
    return result.rows[0].exists;
  },

  // Get users by role
  async findByRole(role: string): Promise<User[]> {
    const query = 'SELECT * FROM users WHERE role = $1 ORDER BY created_at DESC';
    const result = await db.query(query, [role]);
    return result.rows;
  }
};

export default UserModel; 