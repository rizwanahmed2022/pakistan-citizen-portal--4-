import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { api } from '../services/api';
import { Complaint } from '../types';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/StatusBadge';
import { FeedbackModal } from '../components/FeedbackModal';
import {
  ArrowLeft,
  ThumbsUp,
  MapPin,
  Clock,
  Calendar,
  ShieldCheck,
  Star,
  MessageSquare,
  Sparkles,
  Building2,
  FileCheck,
  CheckCircle2,
  AlertCircle,
  Flame,
  User,
  Share2,
} from 'lucide-react';

interface ComplaintDetailsPageProps {
  id: string;
  navigate: (path: string) => void;
}

export function ComplaintDetailsPage({ id, navigate }: ComplaintDetailsPageProps) {
  const { user, isAuthenticated, isOfficer } = useAuth();
  const { success, warning, error } = useToast();

  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [upvoting, setUpvoting] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  const fetchComplaint = async () => {
    setLoading(true);
    try {
      const data = await api.getComplaint(id);
      setComplaint(data.complaint);
    } catch (err: any) {
      error(err.message || 'Complaint not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const handleUpvote = async () => {
    if (!isAuthenticated) {
      warning('Please sign in to upvote this complaint');
      navigate('/login');
      return;
    }

    setUpvoting(true);
    try {
      const res = await api.upvoteComplaint(id);
      success(
        res.hasUpvoted
          ? `Upvoted! Priority escalated to ${res.priority}`
          : 'Upvote removed'
      );
      setComplaint((prev) => (prev ? { ...prev, ...res.complaint } : null));
    } catch (err: any) {
      error(err.message || 'Failed to upvote');
    } finally {
      setUpvoting(false);
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      success('Ticket URL copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-8 h-8 border-4 border-[#01411C] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-slate-500">Loading civic complaint details...</p>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900">Complaint Not Found</h2>
        <p className="text-xs text-slate-500">The ticket requested does not exist or was removed.</p>
        <button
          onClick={() => navigate('/complaints')}
          className="px-4 py-2 bg-[#01411C] text-white rounded-lg text-xs font-bold"
        >
          Back to Public Feed
        </button>
      </div>
    );
  }

  const isOwner = user?.id === complaint.userId;
  const daysSince = Math.floor(
    (Date.now() - new Date(complaint.createdAt).getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Back Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1 as any)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-emerald-950 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors text-xs font-medium inline-flex items-center gap-1.5"
            title="Share ticket link"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Share</span>
          </button>

          {isOfficer && (
            <button
              onClick={() => navigate(`/officer/review/${complaint.id}`)}
              className="px-3 py-1.5 rounded-lg bg-[#01411C] hover:bg-[#045525] text-white text-xs font-bold shadow-xs inline-flex items-center gap-1.5 border border-emerald-800"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
              <span>Officer Case Review</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Ticket Card */}
      <div className="bg-white rounded-xl border border-emerald-900/10 shadow-sm p-6 sm:p-8 space-y-6">
        {/* Ticket Header Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md">
              #CP-{complaint.id.substring(0, 6)}
            </span>
            <CategoryBadge category={complaint.category} />
            <PriorityBadge priority={complaint.priority} score={complaint.priorityScore} />
          </div>

          <StatusBadge status={complaint.status} />
        </div>

        {/* Title and Filing Data */}
        <div className="space-y-3">
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            {complaint.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1.5 font-bold text-emerald-900">
              <MapPin className="w-3.5 h-3.5 text-emerald-700" />
              <span>{complaint.area}</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span>Filed by {complaint.userName || 'Citizen'}</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>{new Date(complaint.createdAt).toLocaleDateString()} ({daysSince} days ago)</span>
            </span>
          </div>
        </div>

        {/* Description & Photo Evidence */}
        <div className="space-y-4">
          <div>
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Citizen Statement
            </h2>
            <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line bg-[#F7FAF8] p-4 rounded-xl border border-emerald-900/10">
              {complaint.description}
            </p>
          </div>

          {complaint.imageUrl && (
            <div>
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Attached Photo Evidence
              </h2>
              <div className="rounded-xl overflow-hidden border border-slate-200 max-h-96 bg-[#042413] flex items-center justify-center">
                <img
                  src={complaint.imageUrl}
                  alt={complaint.title}
                  className="w-full max-h-96 object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          )}
        </div>

        {/* Upvote & Action Bar */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              id="details-upvote-btn"
              onClick={handleUpvote}
              disabled={upvoting}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-2 transition-all shadow-xs ${
                complaint.hasUpvoted
                  ? 'bg-[#01411C] text-white border border-emerald-900'
                  : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200'
              }`}
            >
              <ThumbsUp
                className={`w-4 h-4 ${complaint.hasUpvoted ? 'text-amber-300 fill-amber-300' : 'text-emerald-700'} ${
                  upvoting ? 'animate-bounce' : ''
                }`}
              />
              <span>{complaint.hasUpvoted ? 'Upvoted' : 'Upvote this Issue'}</span>
              <span className="ml-1 px-1.5 py-0.2 rounded bg-emerald-900/10 text-xs font-mono">
                {complaint.upvotes}
              </span>
            </button>

            <span className="text-xs text-slate-500 hidden sm:inline">
              Upvotes boost municipal dispatch priority score.
            </span>
          </div>

          {/* Citizen Feedback Button if Resolved */}
          {complaint.status === 'Resolved' && (
            <div>
              {complaint.feedbackGiven ? (
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  <span>Citizen Rated: {complaint.feedbackRating} / 5 Stars</span>
                </div>
              ) : isOwner ? (
                <button
                  id="details-feedback-btn"
                  onClick={() => setShowFeedbackModal(true)}
                  className="px-4 py-2 bg-[#01411C] hover:bg-[#045525] text-white rounded-lg text-xs sm:text-sm font-bold shadow-xs flex items-center gap-1.5 transition-colors"
                >
                  <MessageSquare className="w-4 h-4 text-amber-300" />
                  <span>Submit Satisfaction Feedback</span>
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Official Department Remarks & Resolution Log */}
      {complaint.officerRemarks && (
        <div className="bg-white rounded-xl border border-emerald-900/10 shadow-sm p-6 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <h2 className="text-sm font-extrabold text-emerald-950 uppercase tracking-wider">
              Official Municipal Remarks
            </h2>
          </div>
          <p className="text-sm text-slate-800 bg-[#F7FAF8] p-4 rounded-lg border border-emerald-200/80 leading-relaxed font-medium">
            "{complaint.officerRemarks}"
          </p>
        </div>
      )}

      {/* Citizen Feedback Display Box if submitted */}
      {complaint.feedbackGiven && complaint.feedbackComments && (
        <div className="bg-white rounded-xl border border-emerald-900/10 shadow-sm p-6 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <h2 className="text-sm font-extrabold text-emerald-950 uppercase tracking-wider">
                Citizen Satisfaction Feedback
              </h2>
            </div>
            <div className="flex items-center text-amber-500">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 ${
                    star <= (complaint.feedbackRating || 5)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-200'
                  }`}
                />
              ))}
            </div>
          </div>
          <p className="text-sm text-slate-800 bg-emerald-50/50 p-4 rounded-lg border border-emerald-200/80 leading-relaxed">
            "{complaint.feedbackComments}"
          </p>
        </div>
      )}

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <FeedbackModal
          complaint={complaint}
          onClose={() => setShowFeedbackModal(false)}
          onSuccess={() => {
            setShowFeedbackModal(false);
            fetchComplaint();
          }}
        />
      )}
    </div>
  );
}
