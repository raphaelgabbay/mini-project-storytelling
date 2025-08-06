import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../helpers/jwt';
import UserModel from '../models/userModel';

// Extend Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        email: string;
        username: string;
        role: string;
      };
    }
  }
}

// Middleware to authenticate JWT token
const authenticateToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      res.status(401).json({ error: 'Access token is required' });
      return;
    }

    const decoded = verifyAccessToken(token);
    if (!decoded) {
      res.status(403).json({ error: 'Invalid or expired token' });
      return;
    }

    // Verify user still exists in database
    const user = await UserModel.findById(decoded.id);
    if (!user) {
      res.status(403).json({ error: 'User no longer exists' });
      return;
    }

    // Add user info to request object
    req.user = {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role
    };

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Middleware to authorize specific roles
const authorizeRole = (roles: string | string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    // Convert single role to array for consistency
    const allowedRoles = Array.isArray(roles) ? roles : [roles];

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({ 
        error: 'Insufficient permissions',
        required: allowedRoles,
        current: req.user.role
      });
      return;
    }

    next();
  };
};

// Middleware to check if user owns the resource or is admin
const authorizeOwnership = (resourceModel: any, resourceIdParam: string = 'id') => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const resourceId = req.params[resourceIdParam];
      if (!resourceId) {
        res.status(400).json({ error: 'Resource ID is required' });
        return;
      }

      // Admin can access any resource
      if (req.user.role === 'admin') {
        next();
        return;
      }

      // Get the resource and check ownership
      const resource = await resourceModel.findById(resourceId);
      if (!resource) {
        res.status(404).json({ error: 'Resource not found' });
        return;
      }

      // Check if user owns the resource
      const ownerField = resource.author_id || resource.user_id || resource.owner_id;
      if (ownerField !== req.user.id) {
        res.status(403).json({ error: 'Access denied' });
        return;
      }

      next();
    } catch (error) {
      console.error('Authorization error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
};

// Optional authentication middleware (doesn't fail if no token)
const optionalAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = verifyAccessToken(token);
      if (decoded) {
        const user = await UserModel.findById(decoded.id);
        if (user) {
          req.user = {
            id: user.id,
            email: user.email,
            username: user.username,
            role: user.role
          };
        }
      }
    }

    next();
  } catch (error) {
    // Don't fail the request, just continue without user
    next();
  }
};

// Rate limiting helper (simple in-memory implementation)
const rateLimit = (maxRequests: number = 100, windowMs: number = 15 * 60 * 1000) => {
  const requests = new Map<string, number[]>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const key = req.ip || req.connection.remoteAddress || 'unknown';
    const now = Date.now();
    const windowStart = now - windowMs;

    // Clean old entries
    if (requests.has(key)) {
      const userRequests = requests.get(key)!.filter(timestamp => timestamp > windowStart);
      requests.set(key, userRequests);
    } else {
      requests.set(key, []);
    }

    const userRequests = requests.get(key)!;
    
    if (userRequests.length >= maxRequests) {
      res.status(429).json({ 
        error: 'Too many requests',
        retryAfter: Math.ceil(windowMs / 1000)
      });
      return;
    }

    userRequests.push(now);
    next();
  };
};

export {
  authenticateToken,
  authorizeRole,
  authorizeOwnership,
  optionalAuth,
  rateLimit
}; 