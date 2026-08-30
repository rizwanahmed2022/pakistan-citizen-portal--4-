import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { storage, SUPER_ADMIN_EMAIL, UserRecord } from './storage';
import { requireOfficer, AuthenticatedRequest } from './auth';
import { UserRole, ManagedUser } from '../src/types';

export const userRouter = Router();

// GET /api/users - List all users with statistics (Officer/Admin only)
userRouter.get('/', requireOfficer, (req: AuthenticatedRequest, res: Response) => {
  try {
    const users = storage.getUsers();
    const complaints = storage.getComplaints();

    // Map complaint count per user email or id
    const countMap: Record<string, number> = {};
    for (const c of complaints) {
      if (c.createdBy?.id) {
        countMap[c.createdBy.id] = (countMap[c.createdBy.id] || 0) + 1;
      }
      if (c.createdBy?.email) {
        countMap[c.createdBy.email.toLowerCase()] = (countMap[c.createdBy.email.toLowerCase()] || 0) + 1;
      }
    }

    const sanitizedUsers: ManagedUser[] = users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
      isSuperAdmin: u.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase(),
      complaintCount: countMap[u.id] || countMap[u.email.toLowerCase()] || 0,
    }));

    // Sort Super Admin first, then officers, then by registration date
    sanitizedUsers.sort((a, b) => {
      if (a.isSuperAdmin) return -1;
      if (b.isSuperAdmin) return 1;
      if (a.role === 'officer' && b.role !== 'officer') return -1;
      if (b.role === 'officer' && a.role !== 'officer') return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return res.json({ users: sanitizedUsers });
  } catch (error) {
    console.error('Error fetching user list:', error);
    return res.status(500).json({ error: 'Failed to retrieve user directory' });
  }
});

// PATCH /api/users/:id/role - Update user role (Officer/Admin only)
userRouter.patch('/:id/role', requireOfficer, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!role || (role !== 'citizen' && role !== 'officer')) {
      return res.status(400).json({ error: 'Valid role (citizen or officer) is required' });
    }

    const targetUser = storage.findUserById(id);
    if (!targetUser) {
      return res.status(404).json({ error: 'User not found in system' });
    }

    // Protection for root super admin
    if (targetUser.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase() && role !== 'officer') {
      return res.status(403).json({ error: 'Cannot demote the primary Super Admin (irizwanms@gmail.com)' });
    }

    const updated = storage.updateUserRole(id, role as UserRole);

    return res.json({
      message: `User role successfully updated to ${role.toUpperCase()}`,
      user: {
        id: updated!.id,
        name: updated!.name,
        email: updated!.email,
        role: updated!.role,
        createdAt: updated!.createdAt,
        isSuperAdmin: updated!.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase(),
      },
    });
  } catch (error: any) {
    console.error('Error updating user role:', error);
    return res.status(500).json({ error: error.message || 'Failed to update user role' });
  }
});

// DELETE /api/users/:id - Delete a user account (Officer/Admin only)
userRouter.delete('/:id', requireOfficer, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const targetUser = storage.findUserById(id);

    if (!targetUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Protection for root super admin
    if (targetUser.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
      return res.status(403).json({ error: 'Cannot delete the primary Super Admin account' });
    }

    // Prevent deleting oneself
    if (req.user?.id === id) {
      return res.status(400).json({ error: 'You cannot delete your own logged-in account' });
    }

    storage.deleteUser(id);

    return res.json({
      message: `User account ${targetUser.email} has been removed from the portal`,
      deletedId: id,
    });
  } catch (error: any) {
    console.error('Error deleting user:', error);
    return res.status(500).json({ error: error.message || 'Failed to delete user' });
  }
});

// POST /api/users - Create new official or citizen directly from console (Officer/Admin only)
userRouter.post('/', requireOfficer, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const emailNorm = email.toLowerCase().trim();
    if (storage.findUserByEmail(emailNorm)) {
      return res.status(400).json({ error: 'A user with this email address already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const userRole: UserRole = role === 'officer' ? 'officer' : 'citizen';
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

    return res.status(201).json({
      message: `${userRole === 'officer' ? 'Officer' : 'Citizen'} account successfully created`,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        createdAt: newUser.createdAt,
        isSuperAdmin: newUser.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase(),
      },
    });
  } catch (error: any) {
    console.error('Error creating user by admin:', error);
    return res.status(500).json({ error: error.message || 'Failed to create user' });
  }
});
