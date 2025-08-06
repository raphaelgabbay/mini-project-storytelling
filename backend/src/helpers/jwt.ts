import jwt from 'jsonwebtoken';
import type { User } from '../../../types';

// JWT configuration
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key';
const ACCESS_TOKEN_EXPIRY = process.env.ACCESS_TOKEN_EXPIRY || '15m';
const REFRESH_TOKEN_EXPIRY = process.env.REFRESH_TOKEN_EXPIRY || '7d';

interface TokenPayload {
  id: number;
  email?: string;
  username?: string;
  role?: string;
  type?: string;
  exp?: number;
}

interface TokenResponse {
  accessToken: string;
  refreshToken: string;
}

const jwtHelpers = {
  // Generate access and refresh tokens
  generateTokens(user: User): TokenResponse {
    const accessToken = (jwt as any).sign(
      {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: ACCESS_TOKEN_EXPIRY }
    );

    const refreshToken = (jwt as any).sign(
      {
        id: user.id,
        type: 'refresh'
      },
      JWT_REFRESH_SECRET,
      { expiresIn: REFRESH_TOKEN_EXPIRY }
    );

    return { accessToken, refreshToken };
  },

  // Verify access token
  verifyAccessToken(token: string): TokenPayload | null {
    try {
      return (jwt as any).verify(token, JWT_SECRET) as TokenPayload;
    } catch (error) {
      return null;
    }
  },

  // Verify refresh token
  verifyRefreshToken(token: string): TokenPayload | null {
    try {
      const decoded = (jwt as any).verify(token, JWT_REFRESH_SECRET) as TokenPayload;
      if (decoded.type !== 'refresh') {
        return null;
      }
      return decoded;
    } catch (error) {
      return null;
    }
  },

  // Generate access token only (for refresh)
  generateAccessToken(user: User): string {
    return (jwt as any).sign(
      {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: ACCESS_TOKEN_EXPIRY }
    );
  },

  // Decode token without verification (for logging/debugging)
  decodeToken(token: string): TokenPayload | null {
    try {
      return (jwt as any).decode(token) as TokenPayload;
    } catch (error) {
      return null;
    }
  },

  // Check if token is expired
  isTokenExpired(token: string): boolean {
    try {
      const decoded = (jwt as any).decode(token) as TokenPayload;
      if (!decoded || !decoded.exp) {
        return true;
      }
      return Date.now() >= decoded.exp * 1000;
    } catch (error) {
      return true;
    }
  },

  // Get token expiration time
  getTokenExpiration(token: string): Date | null {
    try {
      const decoded = (jwt as any).decode(token) as TokenPayload;
      if (!decoded || !decoded.exp) {
        return null;
      }
      return new Date(decoded.exp * 1000);
    } catch (error) {
      return null;
    }
  }
};

export const { generateTokens, verifyAccessToken, verifyRefreshToken, generateAccessToken, decodeToken, isTokenExpired, getTokenExpiration } = jwtHelpers; 