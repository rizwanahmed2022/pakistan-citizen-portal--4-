import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Complaint } from '../types';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/StatusBadge';
import { FeedbackModal } from '../components/FeedbackModal';
import {
  PlusCircle,
  FileText,
  Radio,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  MessageSquare,
  ThumbsUp,
  MapPin,
  Sparkles,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';

interface CitizenDashboardProps {
  navigate: (path: string) => void;
}

export function CitizenDashboard({ navigate }: CitizenDashboardProps) {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedForFeedback, setSelectedForFeedback] = useState<Complaint | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await api.getMyComplaints();
      setComplaints(data.complaints);
    } catch (err) {
      console.error('Failed to load citizen complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const total = complaints.length;
  const pending = complaints.filter((c) => c.status === 'Pending').length;
  const inProgress = complaints.filter((c) => c.status === 'In Progress').length;
  const resolved = complaints.filter((c) => c.status === 'Resolved').length;

  const resolvedNeedingFeedback = complaints.filter(
    (c) => c.status === 'Resolved' && (!c.feedbackGiven || c.feedbackPending)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Welcome Header - Pakistan Official Deep Green */}
      <div className="bg-gradient-to-r from-[#01411C] to-[#043318] rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 border-2 border-[#D4AF37]/50">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
              حکومتِ پاکستان • CITIZEN REDRESSAL DASHBOARD
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            Welcome back, {user?.name || 'Citizen'}
          </h1>
          <p className="text-xs text-emerald-100/90 max-w-xl">
            Track your submitted civic issues, monitor official municipal remarks, upvote nearby community repairs, and submit resolution feedback.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            id="dashboard-new-complaint-btn"
            onClick={() => navigate('/complaints/new')}
            className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#01411C] font-bold text-xs sm:text-sm shadow-sm flex items-center gap-2 transition-colors"
          >
            <PlusCircle className="w-4 h-4 text-[#01411C]" />
            <span>File New Complaint</span>
          </button>

          <button
            id="dashboard-browse-btn"
            onClick={() => navigate('/complaints')}
            className="px-4 py-2 rounded-lg bg-[#032B16] hover:bg-[#065F46] text-emerald-100 font-medium text-xs sm:text-sm border border-emerald-700/80 flex items-center gap-2 transition-colors"
          >
            <Radio className="w-4 h-4 text-amber-300" />
            <span>Browse Grievances</span>
          </button>
        </div>
      </div>

      {/* Pending Feedback Banner if any */}
      {resolvedNeedingFeedback.length > 0 && (
        <div className="bg-emerald-50 border-2 border-emerald-400 rounded-xl p-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-800 shrink-0 mt-0.5 border border-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-bold text-emerald-950">
                  Was your civic issue resolved? ({resolvedNeedingFeedback.length} awaiting feedback)
                </div>
                <p className="text-xs text-emerald-800 mt-0.5">
                  The municipal authority has marked complaint #{resolvedNeedingFeedback[0].id.substring(0, 6)} as Resolved. Please submit your citizen satisfaction rating.
                </p>
              </div>
            </div>

            <button
              id="give-feedback-banner-btn"
              onClick={() => setSelectedForFeedback(resolvedNeedingFeedback[0])}
              className="px-3.5 py-1.5 bg-[#01411C] hover:bg-[#045525] text-white text-xs font-bold rounded-lg shadow-xs shrink-0 flex items-center justify-center gap-1.5 transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5 text-amber-300" />
              <span>Give Feedback Now</span>
            </button>
          </div>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Total */}
        <div className="bg-white p-5 rounded-xl border border-emerald-900/10 shadow-sm flex flex-col justify-between">
          <p className="text-xs font-bold text-slate-500 uppercase mb-1">
            Total Submitted
          </p>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-extrabold text-slate-900">{total}</span>
            <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">All Tickets</span>
          </div>
        </div>

        {/* Pending */}
        <div className="bg-white p-5 rounded-xl border border-emerald-900/10 shadow-sm flex flex-col justify-between">
          <p className="text-xs font-bold text-amber-700 uppercase mb-1">
            Pending Review
          </p>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-extrabold text-amber-700">{pending}</span>
            <span className="text-xs text-amber-800 font-bold bg-amber-50 px-1.5 py-0.5 rounded">In Queue</span>
          </div>
        </div>

        {/* In Progress */}
        <div className="bg-white p-5 rounded-xl border border-emerald-900/10 shadow-sm flex flex-col justify-between">
          <p className="text-xs font-bold text-sky-700 uppercase mb-1">
            In Progress
          </p>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-extrabold text-sky-700">{inProgress}</span>
            <span className="text-xs text-sky-800 font-bold bg-sky-50 px-1.5 py-0.5 rounded">Active Crew</span>
          </div>
        </div>

        {/* Resolved */}
        <div className="bg-white p-5 rounded-xl border border-emerald-900/10 shadow-sm flex flex-col justify-between">
          <p className="text-xs font-bold text-emerald-800 uppercase mb-1">
            Resolved
          </p>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-extrabold text-emerald-700">{resolved}</span>
            <span className="text-xs text-emerald-900 font-bold bg-emerald-100 px-1.5 py-0.5 rounded">Completed</span>
          </div>
        </div>
      </div>

      {/* Quick Action Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          id="card-report-action"
          onClick={() => navigate('/complaints/new')}
          className="p-5 bg-white hover:bg-emerald-50/50 border border-emerald-900/10 rounded-xl text-left shadow-sm transition-all flex items-center justify-between group hover:border-emerald-600"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-900 group-hover:bg-[#01411C] group-hover:text-white transition-colors">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 group-hover:text-emerald-900 transition-colors">
                File a New Complaint
              </div>
              <div className="text-xs text-slate-500">Potholes, water leaks, sanitation & power</div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-800 group-hover:translate-x-0.5 transition-all" />
        </button>

        <button
          id="card-my-complaints-action"
          onClick={() => navigate('/complaints/mine')}
          className="p-5 bg-white hover:bg-emerald-50/50 border border-emerald-900/10 rounded-xl text-left shadow-sm transition-all flex items-center justify-between group hover:border-emerald-600"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-300 flex items-center justify-center text-slate-800 group-hover:bg-[#01411C] group-hover:text-white transition-colors">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 group-hover:text-emerald-900">
                View My Complaints ({complaints.length})
              </div>
              <div className="text-xs text-slate-500">Track status and review officer remarks</div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-all" />
        </button>

        <button
          id="card-browse-feed-action"
          onClick={() => navigate('/complaints')}
          className="p-5 bg-white hover:bg-emerald-50/50 border border-emerald-900/10 rounded-xl text-left shadow-sm transition-all flex items-center justify-between group hover:border-emerald-600"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-900 group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 group-hover:text-emerald-900">Public Grievances Feed</div>
              <div className="text-xs text-slate-500">Upvote local issues & boost municipal priority</div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-all" />
        </button>
      </div>

      {/* Recent Activity Section */}
      <div className="bg-white rounded-xl border border-emerald-900/10 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-[#F7FAF8]">
          <div>
            <h3 className="text-sm font-bold text-emerald-950">
              My Submitted Complaints
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing tickets filed under your citizen profile
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadData}
              title="Refresh"
              className="p-1.5 text-slate-400 hover:text-emerald-900 hover:bg-emerald-50 rounded-md transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => navigate('/complaints/mine')}
              className="text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            Loading your complaints...
          </div>
        ) : complaints.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-200">
              <FileText className="w-6 h-6" />
            </div>
            <div className="text-sm font-bold text-slate-800">No complaints filed yet</div>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Have you noticed a pothole, open garbage dump, or broken streetlight? Report it right away.
            </p>
            <button
              onClick={() => navigate('/complaints/new')}
              className="px-4 py-2 bg-[#01411C] hover:bg-[#045525] text-white rounded-lg text-xs font-bold shadow-xs inline-flex items-center gap-1.5"
            >
              <PlusCircle className="w-3.5 h-3.5 text-amber-300" />
              <span>Report First Issue</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {complaints.slice(0, 5).map((c) => (
              <div
                key={c.id}
                id={`citizen-complaint-${c.id}`}
                className="p-4 sm:p-5 hover:bg-emerald-50/30 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                      #CP-{c.id.substring(0, 6)}
                    </span>
                    <StatusBadge status={c.status} />
                    <CategoryBadge category={c.category} />
                    <PriorityBadge priority={c.priority} score={c.priorityScore} />
                  </div>

                  <button
                    onClick={() => navigate(`/complaints/${c.id}`)}
                    className="text-sm font-bold text-slate-900 hover:text-emerald-800 text-left line-clamp-1 block"
                  >
                    {c.title}
                  </button>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-emerald-700" />
                      <span>{c.area}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <ThumbsUp className="w-3 h-3 text-emerald-700" />
                      <span>{c.upvotes} community upvotes</span>
                    </span>
                    <span>•</span>
                    <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                  </div>

                  {c.officerRemark && (
                    <div className="mt-2 text-xs bg-emerald-50/70 border border-emerald-200 rounded-lg p-2.5 text-slate-800">
                      <span className="font-bold text-emerald-950">Official Officer Remark: </span>
                      {c.officerRemark}
                    </div>
                  )}
                </div>

                <div className="flex sm:flex-col items-end justify-between sm:justify-center gap-2 shrink-0">
                  {c.status === 'Resolved' && (!c.feedbackGiven || c.feedbackPending) && (
                    <button
                      id={`feedback-btn-${c.id}`}
                      onClick={() => setSelectedForFeedback(c)}
                      className="px-3 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-950 border border-emerald-300 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                    >
                      <MessageSquare className="w-3 h-3 text-emerald-700" />
                      <span>Rate Work</span>
                    </button>
                  )}

                  <button
                    id={`view-details-${c.id}`}
                    onClick={() => navigate(`/complaints/${c.id}`)}
                    className="text-emerald-800 font-bold text-xs hover:underline hover:text-emerald-950 flex items-center gap-1 transition-colors"
                  >
                    <span>View Details</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Feedback Modal */}
      {selectedForFeedback && (
        <FeedbackModal
          complaint={selectedForFeedback}
          onClose={() => setSelectedForFeedback(null)}
          onSuccess={() => {
            setSelectedForFeedback(null);
            loadData();
          }}
        />
      )}
    </div>
  );
}
