import React from 'react';
import { ComplaintStatus, PriorityLevel } from '../types';
import { AlertCircle, CheckCircle2, Clock, Flame, ShieldAlert, Sparkles } from 'lucide-react';

export function StatusBadge({ status }: { status: ComplaintStatus }) {
  switch (status) {
    case 'Resolved':
      return (
        <span
          id={`status-resolved-${Math.random().toString(36).substring(7)}`}
          className="badge badge-resolved"
        >
          <CheckCircle2 className="w-3 h-3 text-emerald-700" />
          <span>Resolved</span>
        </span>
      );
    case 'In Progress':
      return (
        <span
          id={`status-inprogress-${Math.random().toString(36).substring(7)}`}
          className="badge badge-progress"
        >
          <Clock className="w-3 h-3 text-blue-700" />
          <span>In Progress</span>
        </span>
      );
    case 'Pending':
    default:
      return (
        <span
          id={`status-pending-${Math.random().toString(36).substring(7)}`}
          className="badge badge-pending"
        >
          <AlertCircle className="w-3 h-3 text-amber-700" />
          <span>Pending</span>
        </span>
      );
  }
}

export function PriorityBadge({
  priority,
  score,
  showScore = true,
}: {
  priority: PriorityLevel;
  score?: number;
  showScore?: boolean;
}) {
  switch (priority) {
    case 'CRITICAL':
      return (
        <span
          id={`priority-critical-${Math.random().toString(36).substring(7)}`}
          className="badge badge-critical"
          title={score !== undefined ? `Priority Score: ${score} (Formula: Upvotes × 2 + Days)` : 'Critical Priority'}
        >
          <Flame className="w-3 h-3 text-rose-600" />
          <span>CRITICAL</span>
          {showScore && score !== undefined && (
            <span className="ml-1 px-1 py-0.2 bg-rose-200 text-rose-950 rounded text-[9px] font-mono">
              {score}
            </span>
          )}
        </span>
      );
    case 'HIGH':
      return (
        <span
          id={`priority-high-${Math.random().toString(36).substring(7)}`}
          className="badge badge-high"
          title={score !== undefined ? `Priority Score: ${score}` : 'High Priority'}
        >
          <ShieldAlert className="w-3 h-3 text-amber-700" />
          <span>HIGH</span>
          {showScore && score !== undefined && (
            <span className="ml-1 px-1 py-0.2 bg-amber-200 text-amber-950 rounded text-[9px] font-mono">
              {score}
            </span>
          )}
        </span>
      );
    case 'MEDIUM':
      return (
        <span
          id={`priority-medium-${Math.random().toString(36).substring(7)}`}
          className="badge badge-medium"
          title={score !== undefined ? `Priority Score: ${score}` : 'Medium Priority'}
        >
          <Sparkles className="w-3 h-3 text-slate-500" />
          <span>MEDIUM</span>
          {showScore && score !== undefined && (
            <span className="ml-1 px-1 py-0.2 bg-slate-200 text-slate-800 rounded text-[9px] font-mono">
              {score}
            </span>
          )}
        </span>
      );
    case 'LOW':
    default:
      return (
        <span
          id={`priority-low-${Math.random().toString(36).substring(7)}`}
          className="badge badge-low"
          title={score !== undefined ? `Priority Score: ${score}` : 'Low Priority'}
        >
          <span>LOW</span>
          {showScore && score !== undefined && (
            <span className="ml-1 px-1 py-0.2 bg-slate-200 text-slate-700 rounded text-[9px] font-mono">
              {score}
            </span>
          )}
        </span>
      );
  }
}

export function CategoryBadge({ category }: { category: string }) {
  const colorMap: Record<string, string> = {
    Road: 'bg-orange-50 text-orange-800 border-orange-200',
    Garbage: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Water: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    Electricity: 'bg-amber-50 text-amber-900 border-amber-200',
    Other: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  };

  const style = colorMap[category] || 'bg-slate-50 text-slate-700 border-slate-200';

  return (
    <span
      id={`cat-badge-${category.toLowerCase()}`}
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${style}`}
    >
      {category}
    </span>
  );
}
