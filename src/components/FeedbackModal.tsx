import React, { useState } from 'react';
import { Star, X, CheckCircle2, MessageSquare } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from './Toast';
import { Complaint } from '../types';

interface FeedbackModalProps {
  complaint: Complaint;
  isOpen?: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  onFeedbackSubmitted?: (updatedComplaint: Complaint) => void;
}

export function FeedbackModal({
  complaint,
  isOpen = true,
  onClose,
  onSuccess,
  onFeedbackSubmitted,
}: FeedbackModalProps) {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const { success, error } = useToast();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.submitFeedback(complaint.id, {
        feedbackRating: rating,
        feedbackComment: comment,
      });
      success('Thank you! Your satisfaction feedback has been recorded with PMDU.');
      if (onFeedbackSubmitted) onFeedbackSubmitted(res.complaint);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      error(err.message || 'Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  const ratingDescriptions: Record<number, string> = {
    1: '1/5 - Very Dissatisfied (Issue not resolved properly)',
    2: '2/5 - Dissatisfied (Substandard quality of work)',
    3: '3/5 - Neutral (Resolution acceptable but slow)',
    4: '4/5 - Satisfied (Good resolution and communication)',
    5: '5/5 - Extremely Satisfied (Prompt, high quality civic repair)',
  };

  const activeRating = hoverRating || rating;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/70 backdrop-blur-xs animate-in fade-in">
      <div
        id="feedback-modal-content"
        className="w-full max-w-lg bg-white rounded-xl shadow-2xl border border-emerald-900/10 overflow-hidden"
      >
        {/* Modal Header */}
        <div className="bg-[#01411C] p-5 text-white relative border-b border-emerald-800">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-emerald-200 hover:text-white p-1 rounded-md hover:bg-[#045525] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-1.5 mb-1.5 text-amber-300 text-xs font-bold uppercase tracking-wider">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Complaint Marked Resolved</span>
          </div>
          <h2 className="text-lg font-extrabold text-white tracking-tight">Was your civic issue resolved?</h2>
          <p className="text-xs text-emerald-100/80 mt-0.5 line-clamp-1">
            #CP-{complaint.id.substring(0, 6)}: {complaint.title}
          </p>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Star Rating selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Citizen Satisfaction Rating
            </label>
            <div className="flex items-center gap-1.5 mb-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  id={`star-btn-${star}`}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="p-1 focus:outline-none transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-7 h-7 ${
                      star <= activeRating
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-200'
                    } transition-colors`}
                  />
                </button>
              ))}
            </div>
            <div className="text-xs font-bold text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
              {ratingDescriptions[activeRating] || 'Select your rating'}
            </div>
          </div>

          {/* Comment textarea */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Feedback Comment <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <div className="relative">
              <textarea
                id="feedback-comment-input"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your feedback on the speed, quality of work, and municipal response..."
                className="w-full text-xs sm:text-sm p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-700 focus:bg-white outline-none resize-none"
              />
              <MessageSquare className="w-4 h-4 text-slate-400 absolute bottom-3 right-3 pointer-events-none" />
            </div>
          </div>

          {/* Officer Remark Recap if present */}
          {(complaint.officerRemarks || complaint.officerRemark) && (
            <div className="text-xs p-3 bg-emerald-50/60 border border-emerald-200 rounded-lg text-slate-800">
              <div className="font-bold mb-0.5 text-emerald-950">Municipal Officer Remark:</div>
              <div className="italic text-slate-700">"{complaint.officerRemarks || complaint.officerRemark}"</div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="submit-feedback-btn"
              disabled={submitting}
              className="px-4 py-1.5 text-xs font-bold text-white bg-[#01411C] hover:bg-[#045525] disabled:opacity-50 rounded-lg shadow-xs transition-colors border border-emerald-900"
            >
              {submitting ? 'Submitting...' : 'Submit Resolution Feedback'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
