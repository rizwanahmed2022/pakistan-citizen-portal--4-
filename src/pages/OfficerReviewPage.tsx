import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { api } from '../services/api';
import { Complaint, ComplaintStatus } from '../types';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/StatusBadge';
import {
  ArrowLeft,
  ShieldCheck,
  Building2,
  Clock,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Calendar,
  User,
  ThumbsUp,
  Save,
  MessageSquare,
} from 'lucide-react';

interface OfficerReviewPageProps {
  id: string;
  navigate: (path: string) => void;
}

export function OfficerReviewPage({ id, navigate }: OfficerReviewPageProps) {
  const { user, isOfficer } = useAuth();
  const { success, error, warning } = useToast();

  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<ComplaintStatus>('Pending');
  const [officerRemark, setOfficerRemark] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadComplaint() {
      setLoading(true);
      try {
        const data = await api.getComplaint(id);
        setComplaint(data.complaint);
        setStatus(data.complaint.status);
        setOfficerRemark(data.complaint.officerRemarks || data.complaint.officerRemark || '');
      } catch (err: any) {
        error(err.message || 'Failed to load complaint');
      } finally {
        setLoading(false);
      }
    }
    loadComplaint();
  }, [id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOfficer) {
      warning('Only authenticated municipal officers can update ticket statuses');
      return;
    }

    setSaving(true);
    try {
      const res = await api.updateComplaintStatus(id, {
        status,
        officerRemark: officerRemark.trim(),
      });
      success(
        status === 'Resolved'
          ? 'Complaint marked as Resolved! Citizen feedback prompt activated.'
          : 'Complaint status and official remarks updated successfully.'
      );
      setComplaint(res.complaint);
      navigate('/officer/dashboard');
    } catch (err: any) {
      error(err.message || 'Failed to update complaint status');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-8 h-8 border-4 border-[#01411C] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-slate-500">Loading municipal case file #CP-{id.substring(0, 6)}...</p>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900">Complaint Not Found</h2>
        <button
          onClick={() => navigate('/officer/dashboard')}
          className="px-4 py-2 bg-[#01411C] text-white rounded-lg text-xs font-bold"
        >
          Return to Operations Queue
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/officer/dashboard')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-emerald-950 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Operations Queue</span>
        </button>

        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#01411C] text-amber-300 text-xs font-bold border border-emerald-800">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>OFFICIAL CASE REVIEW • PMDU</span>
        </div>
      </div>

      {/* Case Overview Card */}
      <div className="bg-white rounded-xl border border-emerald-900/10 shadow-sm overflow-hidden p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md">
              #CP-{complaint.id.substring(0, 6)}
            </span>
            <CategoryBadge category={complaint.category} />
            <PriorityBadge priority={complaint.priority} score={complaint.priorityScore} />
          </div>
          <StatusBadge status={complaint.status} />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
            {complaint.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1 font-bold text-emerald-900">
              <MapPin className="w-3.5 h-3.5 text-emerald-700" />
              {complaint.area}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-slate-400" />
              Filed by {complaint.userName || 'Citizen'} ({complaint.userEmail})
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <ThumbsUp className="w-3.5 h-3.5 text-emerald-700" />
              {complaint.upvotes} Citizens Backed
            </span>
          </div>
        </div>

        {/* Description & Photo */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-[#F7FAF8] p-5 rounded-xl border border-emerald-900/10">
          <div className={complaint.imageUrl ? 'md:col-span-8 space-y-2' : 'md:col-span-12 space-y-2'}>
            <div className="text-xs font-bold text-slate-600 uppercase tracking-wider">
              Citizen Statement
            </div>
            <p className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line">
              {complaint.description}
            </p>
          </div>

          {complaint.imageUrl && (
            <div className="md:col-span-4 space-y-1">
              <div className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                Photo Evidence
              </div>
              <div className="rounded-lg overflow-hidden border border-slate-200 max-h-48 bg-[#042413] flex items-center justify-center">
                <img
                  src={complaint.imageUrl}
                  alt="Evidence"
                  className="w-full h-auto max-h-48 object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          )}
        </div>

        {/* Status Action Form */}
        <form onSubmit={handleSave} className="space-y-6 pt-4 border-t border-slate-100">
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Update Resolution Status <span className="text-rose-500">*</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Option: Pending */}
              <button
                type="button"
                id="status-option-pending"
                onClick={() => setStatus('Pending')}
                className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-all ${
                  status === 'Pending'
                    ? 'border-slate-800 bg-slate-100 ring-2 ring-slate-800/20 font-bold'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <Clock className="w-5 h-5 text-slate-600 mt-0.5" />
                <div>
                  <div className="text-sm font-bold text-slate-900">Pending</div>
                  <div className="text-[11px] text-slate-500">Awaiting department triage</div>
                </div>
              </button>

              {/* Option: In Progress */}
              <button
                type="button"
                id="status-option-inprogress"
                onClick={() => setStatus('In Progress')}
                className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-all ${
                  status === 'In Progress'
                    ? 'border-amber-600 bg-amber-50 ring-2 ring-amber-600/20 font-bold'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <Building2 className="w-5 h-5 text-amber-600 mt-0.5" />
                <div>
                  <div className="text-sm font-bold text-amber-950">In Progress</div>
                  <div className="text-[11px] text-amber-700">Crew dispatched on-site</div>
                </div>
              </button>

              {/* Option: Resolved */}
              <button
                type="button"
                id="status-option-resolved"
                onClick={() => setStatus('Resolved')}
                className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-all ${
                  status === 'Resolved'
                    ? 'border-emerald-700 bg-emerald-50 ring-2 ring-emerald-700/20 font-bold'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-700 mt-0.5" />
                <div>
                  <div className="text-sm font-bold text-emerald-950">Resolved</div>
                  <div className="text-[11px] text-emerald-700">Issue rectified & verified</div>
                </div>
              </button>
            </div>
          </div>

          {/* Official Remarks */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Official Department Remarks / Action Notes
            </label>
            <textarea
              id="officer-remarks-input"
              rows={3}
              value={officerRemark}
              onChange={(e) => setOfficerRemark(e.target.value)}
              placeholder="e.g., Road repair squad deployed. Pothole filled and re-tarred on 24th Oct. Work verified by Sub-Divisional Officer (SDO)."
              className="w-full text-xs sm:text-sm p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none transition-all font-medium"
            />
            <p className="text-[11px] text-slate-500">
              These notes will be immediately visible on the citizen's dashboard and public grievance feed.
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/officer/dashboard')}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>

            <button
              id="save-officer-review-btn"
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-[#01411C] hover:bg-[#045525] disabled:opacity-50 text-white text-xs sm:text-sm font-bold shadow-xs flex items-center gap-2 transition-colors border border-emerald-900"
            >
              <Save className="w-4 h-4 text-amber-300" />
              <span>{saving ? 'Updating Record...' : 'Save & Publish Resolution'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
