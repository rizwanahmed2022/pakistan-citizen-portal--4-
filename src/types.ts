export type UserRole = 'citizen' | 'officer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  isSuperAdmin?: boolean;
}

export interface ManagedUser extends User {
  complaintCount: number;
}

export type ComplaintCategory = 'Road' | 'Garbage' | 'Water' | 'Electricity' | 'Other';

export type ComplaintStatus = 'Pending' | 'In Progress' | 'Resolved';

export type PriorityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  area: string;
  status: ComplaintStatus;
  upvotes: number;
  upvoterIds: string[];
  imageUrl?: string;
  createdBy: {
    id: string;
    name: string;
    email: string;
  };
  officerRemark?: string;
  officerRemarks?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  priority: PriorityLevel;
  priorityScore: number;
  feedbackRating?: number; // 1 to 5
  feedbackComment?: string;
  feedbackGiven: boolean;
  feedbackPending: boolean;
  timeline?: {
    status: ComplaintStatus;
    timestamp: string;
    note?: string;
    updatedBy?: string;
  }[];
}

export interface OfficerStats {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  averageSatisfaction: number;
  feedbackCount: number;
  positiveFeedback: number;
  negativeFeedback: number;
  newToday: number;
  resolvedThisWeek: number;
  categoryCounts: Record<string, number>;
  areaCounts: Record<string, number>;
  statusCounts: Record<string, number>;
  priorityCounts: Record<string, number>;
}

export interface DuplicateCheckResult {
  hasDuplicate: boolean;
  duplicate?: Complaint;
  matchingComplaint?: Complaint;
  duplicateComplaint?: Complaint;
  message?: string;
}
