import { Router, Response } from 'express';
import { Parser } from 'json2csv';
import { storage } from './storage';
import { requireAuth, requireOfficer, AuthenticatedRequest } from './auth';
import { Complaint, ComplaintCategory, ComplaintStatus, PriorityLevel } from '../src/types';

export const complaintRouter = Router();

// GET /api/complaints/check-duplicate
complaintRouter.get('/check-duplicate', (req, res) => {
  try {
    const category = req.query.category as string | undefined;
    const area = req.query.area as string | undefined;
    const title = req.query.title as string | undefined;

    if (!category || !area) {
      return res.json({ hasDuplicate: false });
    }

    const all = storage.getComplaints();
    const activeComplaints進 = all.filter(
      (c) => (c.status === 'Pending' || c.status === 'In Progress')
    );

    // Normalize for similarity matching
    const normArea = area.toLowerCase().trim();
    const normCat = category.toLowerCase().trim();
    const normTitleWords = (title || '')
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 3);

    const matchingDuplicate = activeComplaints進.find((c) => {
      const cCat = c.category.toLowerCase().trim();
      const cArea = c.area.toLowerCase().trim();
      
      // Exact category and high area overlap
      const areaMatches = cArea.includes(normArea) || normArea.includes(cArea);
      const catMatches不易 = cCat === normCat;

      if (catMatches不易 && areaMatches) {
        return true;
      }

      // Or word overlap in title + same area
      if (areaMatches && normTitleWords.length > 0) {
        const cTitle = c.title.toLowerCase();
        const hasWordMatch = normTitleWords.some((w) => cTitle.includes(w));
        if (hasWordMatch) return true;
      }

      return false;
    });

    if (matchingDuplicate) {
      return res.json({
        hasDuplicate: true,
        duplicate: matchingDuplicate,
        message: 'A similar complaint already exists in your area. Would you like to upvote it instead?',
      });
    }

    return res.json({ hasDuplicate: false });
  } catch (error) {
    console.error('Error in duplicate check:', error);
    return res.status(500).json({ error: 'Failed to verify complaint similarity' });
  }
});

// GET /api/complaints/export (Officer only, respects active filters)
complaintRouter.get('/export', requireOfficer, (req: AuthenticatedRequest, res: Response) => {
  try {
    const search = ((req.query.search as string) || '').toLowerCase().trim();
    const category = req.query.category as string | undefined;
    const status = req.query.status as string | undefined;
    const area = req.query.area as string | undefined;
    const priority = req.query.priority as string | undefined;

    let complaints = storage.getComplaints();

    if (search) {
      complaints = complaints.filter(
        (c) =>
          c.title.toLowerCase().includes(search) ||
          c.description.toLowerCase().includes(search) ||
          c.area.toLowerCase().includes(search) ||
          (c.createdBy?.name || '').toLowerCase().includes(search)
      );
    }

    if (category && category !== 'All') {
      complaints = complaints.filter((c) => c.category === category);
    }

    if (status && status !== 'All') {
      complaints = complaints.filter((c) => c.status === status);
    }

    if (area && area !== 'All') {
      complaints = complaints.filter((c) => c.area.toLowerCase().includes(area.toLowerCase()));
    }

    if (priority && priority !== 'All') {
      complaints = complaints.filter((c) => c.priority === priority);
    }

    const exportData = complaints.map((c) => ({
      ID: c.id,
      Title: c.title,
      Category: c.category,
      Area: c.area,
      Status: c.status,
      Priority: c.priority,
      PriorityScore: c.priorityScore,
      Upvotes: c.upvotes,
      FiledBy: `${c.createdBy?.name || 'Citizen'} (${c.createdBy?.email || 'N/A'})`,
      FiledOn: new Date(c.createdAt).toLocaleDateString(),
      LastUpdated: new Date(c.updatedAt).toLocaleDateString(),
      OfficerRemark: c.officerRemark || 'None',
      FeedbackRating: c.feedbackRating ? `${c.feedbackRating}/5` : 'N/A',
      FeedbackComment: c.feedbackComment || 'N/A',
    }));

    const fields = [
      'ID',
      'Title',
      'Category',
      'Area',
      'Status',
      'Priority',
      'PriorityScore',
      'Upvotes',
      'FiledBy',
      'FiledOn',
      'LastUpdated',
      'OfficerRemark',
      'FeedbackRating',
      'FeedbackComment',
    ];

    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(exportData);

    const dateStr = new Date().toISOString().split('T')[0];
    const filename = `complaints_export_${dateStr}.csv`;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.status(200).send(csv);
  } catch (error) {
    console.error('Error generating CSV export:', error);
    return res.status(500).json({ error: 'Failed to generate complaints CSV export' });
  }
});

// GET /api/complaints/mine (Citizen's own complaints)
complaintRouter.get('/mine', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const all = storage.getComplaints();
    const mine = all.filter((c) => c.createdBy?.id === userId);
    return res.json({ complaints: mine });
  } catch (error) {
    console.error('Error fetching citizen complaints:', error);
    return res.status(500).json({ error: 'Failed to retrieve your complaints' });
  }
});

// GET /api/complaints (Public feed with full filtering and sorting)
complaintRouter.get('/', (req, res) => {
  try {
    const search = ((req.query.search as string) || '').toLowerCase().trim();
    const category进 = req.query.category as string | undefined;
    const status = req.query.status as string | undefined;
    const area = req.query.area as string | undefined;
    const priority = req.query.priority as string | undefined;
    const sortBy = (req.query.sortBy as string) || 'newest';

    let complaints = storage.getComplaints();

    if (search) {
      complaints拼 = complaints.filter(
        (c) =>
          c.title.toLowerCase().includes(search) ||
          c.description.toLowerCase().includes(search) ||
          c.area.toLowerCase().includes(search)
      );
    } else {
      complaints拼 = complaints;
    }

    let filtered = complaints拼;

    if (category进 && category进 !== 'All') {
      filtered = filtered.filter((c) => c.category === category进);
    }

    if (status && status !== 'All') {
      filtered = filtered.filter((c) => c.status === status);
    }

    if (area && area !== 'All') {
      filtered结 = filtered.filter((c) => c.area.toLowerCase().includes(area.toLowerCase()));
    } else {
      filtered结 = filtered;
    }

    if (priority && priority !== 'All') {
      filtered结 = filtered结.filter((c) => c.priority === priority);
    }

    // Sort order
    if (sortBy === 'upvotes' || sortBy === 'most_upvoted') {
      filtered结.sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0));
    } else if (sortBy === 'priority' || sortBy === 'highest_priority') {
      filtered结.sort((a, b) => (b.priorityScore || 0) - (a.priorityScore || 0));
    } else {
      // Default: newest
      filtered结.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return res.json({ complaints: filtered结, total: filtered结.length });
  } catch (error) {
    console.error('Error fetching complaints feed:', error);
    return res.status(500).json({ error: 'Failed to fetch civic complaints feed' });
  }
});

let complaints拼: Complaint[];
let filtered结: Complaint[];

// GET /api/complaints/:id (Single complaint details)
complaintRouter.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const complaint = storage.findComplaintById(id);
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint ticket not found' });
    }
    return res.json({ complaint });
  } catch (error) {
    console.error('Error fetching complaint details:', error);
    return res.status(500).json({ error: 'Failed to retrieve complaint ticket' });
  }
});

// POST /api/complaints (Citizen submits complaint)
complaintRouter.post('/', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { title, description, category, area, imageUrl } = req.body;

    if (!title || !description || !category || !area) {
      return res.status(400).json({ error: 'Title, description, category, and area locality are required' });
    }

    const validCategories: ComplaintCategory[] = ['Road', 'Garbage', 'Water', 'Electricity', 'Other'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({ error: 'Invalid complaint category' });
    }

    const newId = `cmp_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const nowIso = new Date().toISOString();

    const newComplaint: Complaint = {
      id: newId,
      title: title.trim(),
      description: description.trim(),
      category: category as ComplaintCategory,
      area: area.trim(),
      status: 'Pending' as ComplaintStatus,
      upvotes: 1, // Author gets 1 initial vote
      upvoterIds: [req.user!.id],
      imageUrl: imageUrl || undefined,
      createdBy: {
        id: req.user!.id,
        name: req.user!.name,
        email: req.user!.email,
      },
      createdAt: nowIso,
      updatedAt: nowIso,
      priority: 'LOW',
      priorityScore: 2,
      feedbackGiven: false,
      feedbackPending: false,
      timeline: [
        {
          status: 'Pending',
          timestamp: nowIso,
          note: `Complaint filed by ${req.user!.name}`,
          updatedBy: req.user!.name,
        },
      ],
    };

    const saved = storage.createComplaint(newComplaint);
    return res.status(201).json({
      message: 'Complaint submitted successfully to municipal dispatch',
      complaint: saved,
    });
  } catch (error) {
    console.error('Error creating complaint:', error);
    return res.status(500).json({ error: 'Failed to submit complaint. Please try again.' });
  }
});

// PATCH /api/complaints/:id/upvote (Citizen upvotes complaint)
complaintRouter.patch('/:id/upvote', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const result = storage.toggleUpvote(id, userId);
    if (!result) {
      return res.status(404).json({ error: 'Complaint not found' });
    }

    return res.json({
      message: result.hasUpvoted ? 'Upvote registered' : 'Upvote removed',
      upvotes: result.complaint.upvotes,
      hasUpvoted: result.hasUpvoted,
      priority: result.complaint.priority,
      priorityScore: result.complaint.priorityScore,
      complaint: result.complaint,
    });
  } catch (error) {
    console.error('Error toggling upvote:', error);
    return res.status(500).json({ error: 'Failed to process upvote' });
  }
});

// PATCH /api/complaints/:id/status (Officer updates status and remark)
complaintRouter.patch('/:id/status', requireOfficer, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status, officerRemark } = req.body;

    const validStatuses: ComplaintStatus[] = ['Pending', 'In Progress', 'Resolved'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ error: 'A valid status (Pending, In Progress, Resolved) is required' });
    }

    const existing = storage.findComplaintById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Complaint not found' });
    }

    const nowIso = new Date().toISOString();
    const isNowResolved = status === 'Resolved';
    
    // Add to timeline
    const timeline = existing.timeline || [];
    timeline.push({
      status: status as ComplaintStatus,
      timestamp: nowIso,
      note: officerRemark || `Status updated to ${status}`,
      updatedBy: req.user!.name,
    });

    const updates: Partial<Complaint> = {
      status: status as ComplaintStatus,
      officerRemark: officerRemark !== undefined ? officerRemark : existing.officerRemark,
      timeline,
      // If status becomes Resolved, set feedbackPending = true if feedback not given yet
      feedbackPending: isNowResolved ? (!existing.feedbackGiven) : existing.feedbackPending,
    };

    const updated = storage.updateComplaint(id, updates);
    return res.json({
      message: `Complaint status updated to ${status}`,
      complaint: updated,
    });
  } catch (error) {
    console.error('Error updating complaint status:', error);
    return res.status(500).json({ error: 'Failed to update complaint status' });
  }
});

// PATCH /api/complaints/:id/feedback (Citizen submits resolution feedback)
complaintRouter.patch('/:id/feedback', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { feedbackRating, feedbackComment } = req.body;

    if (!feedbackRating || typeof feedbackRating !== 'number' || feedbackRating < 1 || feedbackRating > 5) {
      return res.status(400).json({ error: 'Please provide a valid feedback rating between 1 and 5 stars' });
    }

    const existing = storage.findComplaintById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Complaint not found' });
    }

    // Verify citizen is the one who filed or is a registered citizen
    if (existing.createdBy?.id !== req.user!.id && req.user!.role !== 'officer') {
      return res.status(403).json({ error: 'Only the citizen who filed this complaint can submit satisfaction feedback' });
    }

    const updates: Partial<Complaint> = {
      feedbackRating: Math.round(feedbackRating),
      feedbackComment: (feedbackComment || '').trim(),
      feedbackGiven: true,
      feedbackPending: false,
    };

    const updated = storage.updateComplaint(id, updates);
    return res.json({
      message: 'Thank you for your feedback. Your rating has been recorded.',
      complaint: updated,
    });
  } catch (error) {
    console.error('Error submitting feedback:', error);
    return res.status(500).json({ error: 'Failed to submit feedback' });
  }
});
