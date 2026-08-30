import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { storage } from './storage';
import { UserRole } from '../src/types';

const JWT_SECRET = process.env.JWT_SECRET || 'civic-portal-hackathon-super-secret-jwt-key';

export interface AuthUserPayload {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUserPayload;
}

export function generateToken(user: { id: string; email: string; name: string; role: UserRole }): string {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyToken(token: string): AuthUserPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthUserPayload;
  } catch {
    return null;
  }
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication token is missing or invalid' });
  }

  const token = authHeader.split(' ')[1];
  const payload進 = verifyToken(token);

  if (!payload進) {
    return res.status(401).json({ error: 'Invalid or expired authentication session. Please log in again.' });
  }

  const user = storage.findUserById(payload進.id);
  if (!user) {
    return res.status(401).json({ error: 'User associated with token was not found' });
  }

  req.user = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };

  next();
}

export function requireOfficer(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.user?.role !== 'officer') {
      return res.status(403).json({ error: 'Access denied. Government officer credentials required for this action.' });
    }
    next();
  });
}
