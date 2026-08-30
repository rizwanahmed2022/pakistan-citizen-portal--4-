import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { storage, UserRecord, SUPER_ADMIN_EMAIL } from './storage';
import { generateToken, requireAuth, AuthenticatedRequest } from './auth';
import { UserRole } from '../src/types';

export const authRouter = Router();

// POST /api/auth/signup (Public signup always creates citizen accounts)
authRouter.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Full name, email, and password are required' });
    }

    const emailNorm = email.toLowerCase().trim();
    if (!emailNorm.includes('@') || !emailNorm.includes('.')) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters in length' });
    }

    const existing = storage.findUserByEmail(emailNorm);
    if (existing) {
      return res.status(400).json({ error: 'An account with this email address already exists. Please sign in.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Strict constraint: Public registrations are always Citizens.
    // Only the Super Admin (irizwanms@gmail.com) can promote users to Officers/Admins.
    const userRole: UserRole = 'citizen';
    const newId = `usr_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    const newUser: UserRecord = {
      id: newId,
      name: name.trim(),
      email: emailNorm,
      role: userRole,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    storage.createUser(newUser);

    const token = generateToken(newUser);

    return res.status(201).json({
      message: 'Citizen account created successfully',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        createdAt: newUser.createdAt,
        isSuperAdmin: newUser.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase(),
      },
    });
  } catch (error) {
    console.error('Error during user signup:', error);
    return res.status(500).json({ error: 'An error occurred during account creation' });
  }
});

// POST /api/auth/login
authRouter.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const emailNorm = email.toLowerCase().trim();
    const user = storage.findUserByEmail(emailNorm);

    if (!user) {
      return res.status(401).json({ error: 'Invalid email address or password' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email address or password' });
    }

    const token = generateToken(user);

    return res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        isSuperAdmin: user.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase(),
      },
    });
  } catch (error) {
    console.error('Error during user login:', error);
    return res.status(500).json({ error: 'Authentication service encountered an error' });
  }
});

// GET /api/auth/me
authRouter.get('/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = storage.findUserById(req.user!.id);
    if (!user) {
      return res.status(404).json({ error: 'User profile not found' });
    }

    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        isSuperAdmin: user.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase(),
      },
    });
  } catch (error) {
    console.error('Error getting user profile:', error);
    return res.status(500).json({ error: 'Failed to retrieve profile' });
  }
});

// POST /api/seed/reset (Reset database to demo state)
authRouter.post('/seed/reset', (req, res) => {
  try {
    const result = storage.resetToSeed();
    return res.json({
      message: 'Demo dataset successfully restored to original state',
      ...result,
    });
  } catch (error) {
    console.error('Error resetting database:', error);
    return res.status(500).json({ error: 'Failed to reset demo dataset' });
  }
});
