import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Complaint, ComplaintStatus } from '../types';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/StatusBadge';
import { FeedbackModal } from '../components/FeedbackModal';
import {
  FileText,
  PlusCircle,
  MapPin,
  ThumbsUp,
  Clock,
  MessageSquare,
  Search,
  Filter,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';

interface MyComplaintsPageProps {
  navigate: (path: string) => void;
}

export function MyComplaintsPage({ navigate }: MyComplaintsPageProps) {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFeedback, setSelectedFeedback] = useState<Complaint | null>(null);

  const fetchMyComplaints = async () => {
    setLoading(true);
    try {
      const data = await api.getMyComplaints();
      setComplaints(data.complaints);
    } catch (err) {
      console.error('Failed to load complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyComplaints();
  }, []);

  const filteredComplaints = complaints.filter((c) => {
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    const matchesSearch =
      searchTerm === '' ||
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.area.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-950 text-xs font-bold border border-emerald-300">
            <FileText className="w-3.5 h-3.5 text-emerald-700" />
            <span>حکومتِ پاکستان • CITIZEN PORTFOLIO</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-emerald-950 tracking-tight mt-1.5">
            My Lodged Grievances
          </h1>
          <p className="text-xs text-slate-600">
            Track your personal complaints, review official municipal response notes, and rate resolved services.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchMyComplaints}
            title="Refresh list"
            className="p-2 bg-white hover:bg-emerald-50 border border-slate-200 rounded-lg text-slate-700 transition-colors shadow-2xs"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            id="report-new-btn-from-my-complaints"
            onClick={() => navigate('/complaints/new')}
            className="px-4 py-2 bg-[#01411C] hover:bg-[#045525] text-white text-xs sm:text-sm font-bold rounded-lg shadow-xs flex items-center gap-1.5 transition-colors border border-emerald-900"
          >
            <PlusCircle className="w-4 h-4 text-amber-300" />
            <span>Report a Problem</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-emerald-900/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3.5">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5 pointer-events-none" />
          <input
            id="my-complaints-search"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search your tickets by title, keyword, or locality..."
            className="w-full text-xs sm:text-sm pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {['All', 'Pending', 'In Progress', 'Resolved'].map((st) => (
            <button
              key={st}
              id={`filter-tab-${st.toLowerCase().replace(' ', '-')}`}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-[#01411C] text-white shadow-2xs'
                  : 'bg-emerald-50/60 text-emerald-950 hover:bg-emerald-100/60 border border-emerald-200/50'
              }`}
            >
              {st}
              <span className="ml-1.5 text-[10px] opacity-75">
                (
                {st === 'All'
                  ? complaints.length
                  : complaints.filter((c) => c.status === st).length}
                )
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Complaints List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 bg-emerald-50/40 animate-pulse rounded-xl border border-emerald-200/60" />
          ))}
        </div>
      ) : filteredComplaints.length === 0 ? (
        <div className="bg-white rounded-xl border border-emerald-900/10 p-12 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-800 mx-auto border border-emerald-200">
            <FileText className="w-6 h-6" />
          </div>
          <div className="space-y-1 max-w-sm mx-auto">
            <h3 className="font-bold text-slate-800 text-sm">No complaints match your filters</h3>
            <p className="text-xs text-slate-500">
              {complaints.length === 0
                ? "You haven't submitted any complaints yet. Report an issue to help improve your neighborhood."
                : 'Try adjusting your search terms or filter settings.'}
            </p>
          </div>
          {complaints.length === 0 && (
            <button
              onClick={() => navigate('/complaints/new')}
              className="px-4 py-2 bg-[#01411C] hover:bg-[#045525] text-white text-xs font-bold rounded-lg shadow-xs inline-flex items-center gap-1.5 border border-emerald-900"
            >
              <PlusCircle className="w-4 h-4 text-amber-300" />
              <span>Report First Grievance</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredComplaints.map((c) => (
            <div
              key={c.id}
              id={`my-complaint-item-${c.id}`}
              className="bg-white rounded-xl border border-emerald-900/10 p-5 shadow-sm hover:border-emerald-600 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              {/* Left Details */}
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                    #CP-{c.id.substring(0, 6)}
                  </span>
                  <CategoryBadge category={c.category} />
                  <StatusBadge status={c.status} />
                  <PriorityBadge priority={c.priority} score={c.priorityScore} />
                </div>

                <h3
                  onClick={() => navigate(`/complaints/${c.id}`)}
                  className="text-sm font-bold text-slate-900 hover:text-emerald-800 cursor-pointer transition-colors"
                >
                  {c.title}
                </h3>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {c.description}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-0.5">
                  <span className="flex items-center gap-1 font-semibold text-emerald-900">
                    <MapPin className="w-3 h-3 text-emerald-700" />
                    {c.area}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-emerald-800 font-bold">
                    <ThumbsUp className="w-3 h-3 text-emerald-700" />
                    {c.upvotes} Citizens Backed
                  </span>
                  <span>•</span>
                  <span>Filed: {new Date(c.createdAt).toLocaleDateString()}</span>
                </div>

                {/* Official Remarks if present */}
                {c.officerRemarks && (
                  <div className="text-xs bg-[#F7FAF8] border border-emerald-900/10 p-3 rounded-lg text-slate-700 mt-1.5">
                    <span className="font-bold text-emerald-950">Official Municipal Action:</span>{' '}
                    <span className="italic">"{c.officerRemarks}"</span>
                  </div>
                )}
              </div>

              {/* Right Side Actions / Image */}
              <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-3 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                {c.imageUrl && (
                  <img
                    src={c.imageUrl}
                    alt="Evidence"
                    className="w-14 h-14 object-cover rounded-lg border border-slate-200 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                )}

                <div className="flex items-center gap-2">
                  {c.status === 'Resolved' && (!c.feedbackGiven || c.feedbackPending) && (
                    <button
                      id={`rate-feedback-btn-${c.id}`}
                      onClick={() => setSelectedFeedback(c)}
                      className="px-3 py-1.5 bg-[#01411C] hover:bg-[#045525] text-white text-xs font-bold rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors border border-emerald-900"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-amber-300" />
                      <span>Rate Service</span>
                    </button>
                  )}

                  <button
                    id={`view-details-btn-${c.id}`}
                    onClick={() => navigate(`/complaints/${c.id}`)}
                    className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg flex items-center gap-1 transition-colors"
                  >
                    <span>View Ticket</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Feedback Modal */}
      {selectedFeedback && (
        <FeedbackModal
          complaint={selectedFeedback}
          onClose={() => setSelectedFeedback(null)}
          onSuccess={() => {
            setSelectedFeedback(null);
            fetchMyComplaints();
          }}
        />
      )}
    </div>
  );
}
