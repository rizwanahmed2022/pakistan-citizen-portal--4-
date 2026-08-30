import React from 'react';
import { AlertTriangle, ArrowRight, ThumbsUp, X, MapPin, Tag } from 'lucide-react';
import { Complaint } from '../types';
import { StatusBadge, PriorityBadge } from './StatusBadge';

interface DuplicateWarningModalProps {
  duplicate: Complaint;
  isOpen: boolean;
  onClose: () => void;
  onUpvoteExisting: (duplicateId: string) => void;
  onSubmitAnyway: () => void;
}

export function DuplicateWarningModal({
  duplicate,
  isOpen,
  onClose,
  onUpvoteExisting,
  onSubmitAnyway,
}: DuplicateWarningModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/70 backdrop-blur-xs animate-in fade-in">
      <div
        id="duplicate-warning-dialog"
        className="w-full max-w-xl bg-white rounded-xl shadow-2xl border border-amber-300 overflow-hidden"
      >
        {/* Header */}
        <div className="bg-[#01411C] p-5 text-white relative border-b border-emerald-800">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-emerald-200 hover:text-white p-1 rounded-md hover:bg-[#045525] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-400/20 text-amber-300 flex items-center justify-center border border-amber-400/30">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">Similar Civic Grievance Detected</h2>
              <p className="text-xs text-emerald-100/80">
                A matching complaint is already actively tracked in this locality
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
            A similar complaint already exists in your area. Upvoting it boosts its municipal priority score and expedites officer dispatch:
          </p>

          {/* Existing Duplicate Card Preview */}
          <div className="p-4 bg-[#F7FAF8] border border-emerald-900/10 rounded-xl space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-slate-700 bg-slate-200/70 px-2 py-0.5 rounded-md">
                    #CP-{duplicate.id.substring(0, 6)}
                  </span>
                  <StatusBadge status={duplicate.status} />
                  <PriorityBadge priority={duplicate.priority} score={duplicate.priorityScore} />
                </div>
                <h3 className="text-sm font-bold text-slate-900 line-clamp-2">
                  {duplicate.title}
                </h3>
              </div>
              {duplicate.imageUrl && (
                <img
                  src={duplicate.imageUrl}
                  alt="Existing complaint"
                  className="w-12 h-12 object-cover rounded-lg border border-slate-200 shrink-0"
                  referrerPolicy="no-referrer"
                />
              )}
            </div>

            <p className="text-xs text-slate-600 line-clamp-2">{duplicate.description}</p>

            <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 pt-2 border-t border-emerald-900/10 gap-2">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 font-semibold text-emerald-900">
                  <MapPin className="w-3 h-3 text-emerald-700" />
                  {duplicate.area}
                </span>
                <span className="flex items-center gap-1 text-slate-700">
                  <Tag className="w-3 h-3 text-slate-400" />
                  {duplicate.category}
                </span>
              </div>
              <div className="font-bold text-emerald-800 flex items-center gap-1">
                <ThumbsUp className="w-3 h-3 text-emerald-700" />
                <span>{duplicate.upvotes} Citizens Supported</span>
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-700 bg-emerald-50 border border-emerald-200 p-3 rounded-lg">
            <strong className="text-emerald-950">Why upvote?</strong> Complaints with higher community upvotes automatically receive{' '}
            <strong className="text-rose-700">HIGH or CRITICAL priority</strong> on the municipal operations queue and are escalated for immediate crew dispatch.
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              id="submit-anyway-btn"
              onClick={onSubmitAnyway}
              className="w-full sm:w-auto px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200"
            >
              Submit as New Complaint Anyway
            </button>
            <button
              type="button"
              id="upvote-existing-btn"
              onClick={() => onUpvoteExisting(duplicate.id)}
              className="w-full sm:w-auto px-4 py-2 text-xs font-bold text-white bg-[#01411C] hover:bg-[#045525] rounded-lg shadow-xs flex items-center justify-center gap-1.5 transition-colors border border-emerald-900"
            >
              <ThumbsUp className="w-3.5 h-3.5 text-amber-300" />
              <span>Upvote Existing Grievance</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
