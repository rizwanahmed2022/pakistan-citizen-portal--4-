import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { Complaint, User, PriorityLevel, ComplaintCategory, ComplaintStatus } from '../src/types';

const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const COMPLAINTS_FILE = path.join(DATA_DIR, 'complaints.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export interface UserRecord extends User {
  passwordHash: string;
}

// In-memory caches for fast access and persistence sync
let memoryUsers: UserRecord[] = [];
let memoryComplaints: Complaint[] = [];

/**
 * Dynamic Priority Scoring Formula:
 * Score = upvotes * 2 + daysSinceCreated
 * Score < 5: LOW
 * Score 5-15: MEDIUM
 * Score 16-30: HIGH
 * Score > 30: CRITICAL
 */
export function calculatePriority(complaint: { upvotes: number; createdAt: string }): {
  priority: PriorityLevel;
  priorityScore: number;
} {
  const createdDate = new Date(complaint.createdAt);
  const now = new Date();
  const diffMs = Math.max(0, now.getTime() - createdDate.getTime());
  const daysSinceCreated = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  const score = (complaint.upvotes || 0) * 2 + daysSinceCreated;
  
  let priority: PriorityLevel = 'LOW';
  if (score > 30) {
    priority = 'CRITICAL';
  } else if (score >= 16) {
    priority = 'HIGH';
  } else if (score >= 5) {
    priority = 'MEDIUM';
  } else {
    priority = 'LOW';
  }

  return { priority, priorityScore: score };
}

export const SUPER_ADMIN_EMAIL = 'irizwanms@gmail.com';

// Save memory state to disk safely
export function persistData() {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(memoryUsers, null, 2), 'utf-8');
    fs.writeFileSync(COMPLAINTS_FILE, JSON.stringify(memoryComplaints, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error persisting database data to disk:', err);
  }
}

// Initialize database with clean, dynamic state (no dummy mock data)
export function initAndSeedDatabase(forceReset = false) {
  if (!forceReset && fs.existsSync(USERS_FILE) && fs.existsSync(COMPLAINTS_FILE)) {
    try {
      const uData = fs.readFileSync(USERS_FILE, 'utf-8');
      const cData = fs.readFileSync(COMPLAINTS_FILE, 'utf-8');
      memoryUsers = JSON.parse(uData);
      memoryComplaints = JSON.parse(cData);
    } catch (e) {
      console.warn('Failed to parse existing data files. Re-initializing empty storage...', e);
      memoryUsers = [];
      memoryComplaints = [];
    }
  } else {
    memoryUsers = [];
    memoryComplaints = [];
  }

  // Ensure root super admin irizwanms@gmail.com with password Rizwan123 exists
  const salt = bcrypt.genSaltSync(10);
  const rootAdminHash = bcrypt.hashSync('Rizwan123', salt);
  const citizenPasswordHash = bcrypt.hashSync('Citizen123!', salt);

  const existingRootAdmin = memoryUsers.find((u) => u.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase());
  if (!existingRootAdmin) {
    const rootAdminUser: UserRecord = {
      id: 'usr_root_admin_rizwan',
      name: 'Rizwan (Super Admin)',
      email: SUPER_ADMIN_EMAIL,
      role: 'officer',
      passwordHash: rootAdminHash,
      createdAt: new Date().toISOString(),
    };
    memoryUsers.unshift(rootAdminUser);
  } else {
    // Keep password and officer role guaranteed for root admin
    existingRootAdmin.role = 'officer';
    existingRootAdmin.name = 'Rizwan (Super Admin)';
    existingRootAdmin.passwordHash = rootAdminHash;
  }

  // Ensure citizen sample account exists if empty
  const existingCitizen = memoryUsers.find((u) => u.email.toLowerCase() === 'citizen@example.com');
  if (!existingCitizen) {
    const citizenUser: UserRecord = {
      id: 'usr_citizen_default',
      name: 'Tariq Mehmood (Citizen)',
      email: 'citizen@example.com',
      role: 'citizen',
      passwordHash: citizenPasswordHash,
      createdAt: new Date().toISOString(),
    };
    memoryUsers.push(citizenUser);
  }

  // Zero dummy complaints - fully dynamic
  if (forceReset) {
    memoryComplaints = [];
  }

  persistData();
  console.log(`Database initialized: ${memoryUsers.length} users, ${memoryComplaints.length} complaints (clean dynamic state).`);
}

// Storage Operations Helper functions
export const storage = {
  // Users
  getUsers(): UserRecord[] {
    return memoryUsers;
  },
  findUserById(id: string): UserRecord | undefined {
    return memoryUsers.find((u) => u.id === id);
  },
  findUserByEmail(email: string): UserRecord | undefined {
    return memoryUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },
  createUser(user: UserRecord): UserRecord {
    memoryUsers.push(user);
    persistData();
    return user;
  },
  updateUserRole(id: string, newRole: UserRole): UserRecord | undefined {
    const user = memoryUsers.find((u) => u.id === id);
    if (!user) return undefined;
    // Cannot demote root admin
    if (user.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase() && newRole !== 'officer') {
      throw new Error('Cannot revoke admin rights from the primary Super Admin');
    }
    user.role = newRole;
    persistData();
    return user;
  },
  deleteUser(id: string): boolean {
    const idx = memoryUsers.findIndex((u) => u.id === id);
    if (idx === -1) return false;
    if (memoryUsers[idx].email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
      throw new Error('Cannot delete the primary Super Admin account');
    }
    memoryUsers.splice(idx, 1);
    persistData();
    return true;
  },

  // Complaints
  getComplaints(): Complaint[] {
    // Recalculate priority dynamically on read
    return memoryComplaints.map((c) => {
      const { priority, priorityScore } = calculatePriority(c);
      return { ...c, priority, priorityScore };
    });
  },
  findComplaintById(id: string): Complaint | undefined {
    const found = memoryComplaints.find((c) => c.id === id);
    if (!found) return undefined;
    const { priority, priorityScore } = calculatePriority(found);
    return { ...found, priority, priorityScore };
  },
  createComplaint(complaint: Complaint): Complaint {
    const { priority, priorityScore } = calculatePriority(complaint);
    const fullComplaint: Complaint = {
      ...complaint,
      priority,
      priorityScore,
    };
    memoryComplaints.unshift(fullComplaint);
    persistData();
    return fullComplaint;
  },
  updateComplaint(id: string, updates: Partial<Complaint>): Complaint | undefined {
    const idx = memoryComplaints.findIndex((c) => c.id === id);
    if (idx === -1) return undefined;
    
    const current = memoryComplaints[idx];
    const updated = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    
    const { priority, priorityScore } = calculatePriority(updated);
    const fullUpdated: Complaint = {
      ...updated,
      priority,
      priorityScore,
    };
    
    memoryComplaints[idx] = fullUpdated;
    persistData();
    return fullUpdated;
  },
  toggleUpvote(complaintId: string, userId: string): { complaint: Complaint; hasUpvoted: boolean } | undefined {
    const idx = memoryComplaints.findIndex((c) => c.id === complaintId);
    if (idx === -1) return undefined;
    
    const complaint = memoryComplaints[idx];
    const voterIds = complaint.upvoterIds || [];
    const alreadyUpvoted = voterIds.includes(userId);
    
    let nextVoterIds: string[];
    let nextUpvotes: number;
    let hasUpvoted: boolean;

    if (alreadyUpvoted) {
      // Remove upvote
      nextVoterIds = voterIds.filter((id) => id !== userId);
      nextUpvotes = Math.max(0, complaint.upvotes - 1);
      hasUpvoted = false;
    } else {
      // Add upvote
      nextVoterIds = [...voterIds, userId];
      nextUpvotes = (complaint.upvotes || 0) + 1;
      hasUpvoted = true;
    }

    const updated = {
      ...complaint,
      upvotes: nextUpvotes,
      upvoterIds: nextVoterIds,
      updatedAt: new Date().toISOString(),
    };

    const { priority, priorityScore } = calculatePriority(updated);
    const fullUpdated: Complaint = {
      ...updated,
      priority,
      priorityScore,
    };

    memoryComplaints[idx] = fullUpdated;
    persistData();
    return { complaint: fullUpdated, hasUpvoted };
  },
  resetToSeed() {
    initAndSeedDatabase(true);
    return { success: true, count: memoryComplaints.length };
  },
};

// Initialize once at startup (clean dynamic reset)
initAndSeedDatabase(true);
