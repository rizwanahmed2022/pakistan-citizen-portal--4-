import { Router, Response } from 'express';
import { storage } from './storage';
import { requireOfficer, AuthenticatedRequest } from './auth';
import { OfficerStats } from '../src/types';

export const analyticsRouter = Router();

export function computeOfficerStats(): OfficerStats {
  const complaints = storage.getComplaints();
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  let pending = 0;
  let inProgress = 0;
  let resolved = 0;
  let critical = 0;
  let high = 0;
  let medium = 0;
  let low = 0;
  let newToday = 0;
  let resolvedThisWeek = 0;

  let totalRatingSum = 0;
  let feedbackCount = 0;
  let positiveFeedback = 0;
  let negativeFeedback = 0;

  const categoryCounts: Record<string, number> = {
    Road: 0,
    Garbage: 0,
    Water: 0,
    Electricity: 0,
    Other: 0,
  };

  const statusCounts: Record<string, number> = {
    Pending: 0,
    'In Progress': 0,
    Resolved: 0,
  };

  const priorityCounts: Record<string, number> = {
    CRITICAL: 0,
    HIGH: 0,
    MEDIUM: 0,
    LOW: 0,
  };

  const areaCounts: Record<string, number> = {};

  for (const c of complaints) {
    // Status counts
    if (c.status === 'Pending') pending++;
    else if (c.status === 'In Progress') inProgress++;
    else if (c.status === 'Resolved') resolved++;

    if (c.status) {
      statusCounts[c.status] = (statusCounts[c.status] || 0) + 1;
    }

    // Priority counts
    if (c.priority === 'CRITICAL') critical++;
    else if (c.priority === 'HIGH') high++;
    else if (c.priority === 'MEDIUM') medium++;
    else if (c.priority === 'LOW') low++;

    if (c.priority) {
      priorityCounts[c.priority] = (priorityCounts[c.priority] || 0) + 1;
    }

    // Category counts
    if (c.category) {
      categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
    }

    // Area counts
    if (c.area) {
      const trimmedArea = c.area.trim();
      areaCounts[trimmedArea] = (areaCounts[trimmedArea] || 0) + 1;
    }

    // Created today
    if (c.createdAt && c.createdAt.startsWith(todayStr)) {
      newToday++;
    }

    // Resolved this week
    if (c.resolvedAt) {
      const resolvedDate = new Date(c.resolvedAt);
      if (resolvedDate >= oneWeekAgo) {
        resolvedThisWeek++;
      }
    }

    // Feedback
    if (c.feedbackRating) {
      totalRatingSum += c.feedbackRating;
      feedbackCount++;
      if (c.feedbackRating >= 4) {
        positiveFeedback++;
      } else if (c.feedbackRating <= 2) {
        negativeFeedback++;
      }
    }
  }

  const averageSatisfaction = feedbackCount > 0 ? Number((totalRatingSum / feedbackCount).toFixed(1)) : 5.0;

  return {
    total: complaints.length,
    pending,
    inProgress,
    resolved,
    critical,
    high,
    medium,
    low,
    averageSatisfaction,
    feedbackCount,
    positiveFeedback,
    negativeFeedback,
    newToday,
    resolvedThisWeek,
    categoryCounts,
    areaCounts,
    statusCounts,
    priorityCounts,
  };
}

// GET /api/analytics/public-stats (Public real-time statistics for landing page)
analyticsRouter.get('/public-stats', (req, res) => {
  try {
    const stats = computeOfficerStats();
    const complaints = storage.getComplaints();

    // Find top urgent active complaint for live priority spotlight
    const activeComplaints = complaints.filter((c) => c.status !== 'Resolved');
    const topAlert = activeComplaints.sort((a, b) => (b.priorityScore || 0) - (a.priorityScore || 0))[0] || null;

    const actionRate =
      stats.total > 0
        ? `${Math.round(((stats.resolved + stats.inProgress) / stats.total) * 100)}%`
        : '100%';

    return res.json({
      total: stats.total,
      pending: stats.pending,
      inProgress: stats.inProgress,
      resolved: stats.resolved,
      critical: stats.critical,
      averageSatisfaction: stats.averageSatisfaction,
      feedbackCount: stats.feedbackCount,
      actionRate,
      topAlert,
    });
  } catch (error) {
    console.error('Error compiling public statistics:', error);
    return res.status(500).json({ error: 'Failed to compile public statistics' });
  }
});

// GET /api/analytics/stats (Full officer statistics)
analyticsRouter.get('/stats', requireOfficer, (req: AuthenticatedRequest, res: Response) => {
  try {
    const stats = computeOfficerStats();
    return res.json({ stats });
  } catch (error) {
    console.error('Error compiling officer statistics:', error);
    return res.status(500).json({ error: 'Failed to compile officer analytics' });
  }
});
