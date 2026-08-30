import { Complaint, OfficerStats, DuplicateCheckResult, User } from '../types';

const API_BASE = '/api';

function getHeaders(isJson = true): Record<string, string> {
  const headers: Record<string, string> = {};
  if (isJson) {
    headers['Content-Type'] = 'application/json';
  }
  const token = localStorage.getItem('civic_auth_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let errorMsg = 'An unexpected error occurred';
    try {
      const data = await res.json();
      errorMsg = data.error || data.message || errorMsg;
    } catch {
      // Non-JSON error
      errorMsg = `Server error (${res.status} ${res.statusText})`;
    }
    throw new Error(errorMsg);
  }
  return res.json();
}

export const api = {
  // Auth
  async signup(data: { name: string; email: string; password: string; role?: string }): Promise<{ token: string; user: User; message: string }> {
    const res = await fetch(`${API_BASE}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  async login(data: { email: string; password: string }): Promise<{ token: string; user: User; message: string }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  async getMe(): Promise<{ user: User }> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async getPublicStats(): Promise<{
    total: number;
    pending: number;
    inProgress: number;
    resolved: number;
    critical: number;
    averageSatisfaction: number;
    feedbackCount: number;
    actionRate: string;
    topAlert: Complaint | null;
  }> {
    const res = await fetch(`${API_BASE}/analytics/public-stats`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async resetDemoData(): Promise<{ success: boolean; message: string; count: number }> {
    const res = await fetch(`${API_BASE}/auth/seed/reset`, {
      method: 'POST',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Complaints
  async getComplaints(params?: {
    search?: string;
    category?: string;
    status?: string;
    area?: string;
    priority?: string;
    sortBy?: string;
  }): Promise<{ complaints: Complaint[]; total: number }> {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          query.set(key, val);
        }
      });
    }
    const res = await fetch(`${API_BASE}/complaints?${query.toString()}`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async getMyComplaints(): Promise<{ complaints: Complaint[] }> {
    const res = await fetch(`${API_BASE}/complaints/mine`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async getComplaint(id: string): Promise<{ complaint: Complaint }> {
    const res = await fetch(`${API_BASE}/complaints/${id}`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async checkDuplicate(params: { category: string; area: string; title?: string }): Promise<DuplicateCheckResult> {
    const query = new URLSearchParams({
      category: params.category,
      area: params.area,
      title: params.title || '',
    });
    const res = await fetch(`${API_BASE}/complaints/check-duplicate?${query.toString()}`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async createComplaint(data: {
    title: string;
    description: string;
    category: string;
    area: string;
    imageUrl?: string;
  }): Promise<{ message: string; complaint: Complaint }> {
    const res = await fetch(`${API_BASE}/complaints`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  async upvoteComplaint(id: string): Promise<{
    message: string;
    upvotes: number;
    hasUpvoted: boolean;
    priority: string;
    priorityScore: number;
    complaint: Complaint;
  }> {
    const res = await fetch(`${API_BASE}/complaints/${id}/upvote`, {
      method: 'PATCH',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async updateComplaintStatus(
    id: string,
    data: { status: string; officerRemark?: string }
  ): Promise<{ message: string; complaint: Complaint }> {
    const res = await fetch(`${API_BASE}/complaints/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  async submitFeedback(
    id: string,
    data: { feedbackRating: number; feedbackComment?: string }
  ): Promise<{ message: string; complaint: Complaint }> {
    const res = await fetch(`${API_BASE}/complaints/${id}/feedback`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  // Officer Analytics
  async getOfficerStats(): Promise<{ stats: OfficerStats }> {
    const res = await fetch(`${API_BASE}/officer/stats`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Export CSV
  async downloadComplaintsCSV(filters?: {
    search?: string;
    category?: string;
    status?: string;
    area?: string;
    priority?: string;
  }): Promise<void> {
    const query = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '' && val !== 'All') {
          query.set(key, val);
        }
      });
    }
    const token = localStorage.getItem('civic_auth_token');
    const res = await fetch(`${API_BASE}/complaints/export?${query.toString()}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    if (!res.ok) {
      throw new Error('Failed to download CSV export');
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const dateStr = new Date().toISOString().split('T')[0];
    a.download = `complaints_export_${dateStr}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },
};
