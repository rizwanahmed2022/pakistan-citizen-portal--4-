import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { api } from '../services/api';
import { Complaint } from '../types';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/StatusBadge';
import {
  Radio,
  Search,
  Filter,
  ThumbsUp,
  MapPin,
  Clock,
  ArrowUpDown,
  PlusCircle,
  Sparkles,
  RefreshCw,
  ExternalLink,
  Flame,
  CheckCircle2,
} from 'lucide-react';

interface PublicFeedPageProps {
  navigate: (path: string) => void;
  initialCategory?: string;
}

export function PublicFeedPage({ navigate, initialCategory }: PublicFeedPageProps) {
  const { isAuthenticated, isCitizen } = useAuth();
  const { success, warning, error } = useToast();

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [upvotingIds, setUpvotingIds] = useState<Set<string>>(new Set());

  // Filter & Search states
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>(initialCategory || 'All');
  const [status, setStatus] = useState<string>('All');
  const [priority, setPriority] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>('priority');

  const fetchFeed = async () => {
    setLoading(true);
    try {
      const data = await api.getComplaints({
        search: search.trim() || undefined,
        category: category !== 'All' ? category : undefined,
        status: status !== 'All' ? status : undefined,
        priority: priority !== 'All' ? priority : undefined,
        sortBy,
      });
      setComplaints(data.complaints);
    } catch (err: any) {
      console.error('Failed to load public feed:', err);
      error(err.message || 'Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed();
  }, [category, status, priority, sortBy]);

  // Debounced text search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFeed();
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const handleUpvote = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      warning('Please sign in or use a demo account to upvote complaints');
      navigate('/login');
      return;
    }

    if (upvotingIds.has(id)) return;
    setUpvotingIds((prev) => new Set(prev).add(id));

    try {
      const res = await api.upvoteComplaint(id);
      success(
        res.hasUpvoted
          ? `Upvoted! Priority updated to ${res.priority} (Score: ${res.priorityScore})`
          : 'Upvote removed'
      );

      // Update complaint in state
      setComplaints((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...res.complaint } : c))
      );
    } catch (err: any) {
      error(err.message || 'Failed to upvote');
    } finally {
      setUpvotingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-900 text-xs font-bold border border-emerald-300">
            <Radio className="w-3.5 h-3.5 text-emerald-700" />
            <span>حکومتِ پاکستان • PUBLIC GRIEVANCE FEED</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-emerald-950 tracking-tight mt-1.5">
            Public Civic Grievances & Upvote Feed
          </h1>
          <p className="text-xs text-slate-600">
            Browse active municipal issues in your district/ward, support community concerns with your upvote, and monitor resolution timelines.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchFeed}
            title="Refresh Feed"
            className="p-2 bg-white hover:bg-emerald-50 border border-slate-200 rounded-lg text-slate-700 transition-colors shadow-2xs"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {isCitizen && (
            <button
              id="feed-report-btn"
              onClick={() => navigate('/complaints/new')}
              className="px-4 py-2 bg-[#01411C] hover:bg-[#045525] text-white text-xs sm:text-sm font-bold rounded-lg shadow-xs flex items-center gap-1.5 transition-colors border border-emerald-800"
            >
              <PlusCircle className="w-4 h-4 text-amber-300" />
              <span>Report a Problem</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and Control Dashboard */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-emerald-900/10 shadow-sm space-y-3.5">
        {/* Top search & sorting row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5 pointer-events-none" />
            <input
              id="feed-search-input"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by keywords, potholes, street name, locality..."
              className="w-full text-xs sm:text-sm pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
            />
          </div>

          <div className="md:col-span-4 flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              id="feed-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full text-xs sm:text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none font-semibold text-slate-700"
            >
              <option value="priority">Sort by Urgency (Priority Score)</option>
              <option value="upvotes">Sort by Most Upvoted</option>
              <option value="newest">Sort by Newest First</option>
              <option value="oldest">Sort by Oldest First</option>
            </select>
          </div>
        </div>

        {/* Filter Pills row */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Category Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-bold text-slate-500 uppercase text-[10px] mr-1">Category:</span>
            {['All', 'Road', 'Garbage', 'Water', 'Electricity', 'Other'].map((cat) => (
              <button
                key={cat}
                id={`cat-filter-${cat.toLowerCase()}`}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1 rounded-md font-bold transition-all ${
                  category === cat
                    ? 'bg-[#01411C] text-white shadow-2xs'
                    : 'bg-emerald-50/70 text-emerald-950 hover:bg-emerald-100/70 border border-emerald-200/60'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-bold text-slate-500 uppercase text-[10px] mr-1">Status:</span>
            {['All', 'Pending', 'In Progress', 'Resolved'].map((st) => (
              <button
                key={st}
                id={`status-filter-${st.toLowerCase().replace(' ', '-')}`}
                onClick={() => setStatus(st)}
                className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                  status === st
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Priority Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-bold text-slate-500 uppercase text-[10px] mr-1">Priority:</span>
            {['All', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((pr) => (
              <button
                key={pr}
                id={`priority-filter-${pr.toLowerCase()}`}
                onClick={() => setPriority(pr)}
                className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                  priority === pr
                    ? pr === 'CRITICAL'
                      ? 'bg-rose-600 text-white'
                      : pr === 'HIGH'
                      ? 'bg-amber-600 text-white'
                      : 'bg-[#01411C] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {pr}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Complaints Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-64 bg-emerald-50/50 animate-pulse rounded-xl border border-emerald-200" />
          ))}
        </div>
      ) : complaints.length === 0 ? (
        <div className="bg-white rounded-xl border border-emerald-900/10 p-12 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-700 mx-auto border border-emerald-200">
            <Filter className="w-6 h-6" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="font-bold text-slate-900 text-sm">No complaints match your filters</h3>
            <p className="text-xs text-slate-500">
              Try adjusting your category, status, or search keywords to see other civic grievances.
            </p>
          </div>
          <button
            onClick={() => {
              setSearch('');
              setCategory('All');
              setStatus('All');
              setPriority('All');
              setSortBy('priority');
            }}
            className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold rounded-lg transition-colors border border-emerald-200"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {complaints.map((c) => (
            <div
              key={c.id}
              id={`feed-complaint-card-${c.id}`}
              onClick={() => navigate(`/complaints/${c.id}`)}
              className="bg-white rounded-xl border border-emerald-900/10 hover:border-emerald-600 hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden cursor-pointer group"
            >
              {/* Photo Header if available */}
              {c.imageUrl && (
                <div className="h-40 w-full bg-slate-100 relative overflow-hidden">
                  <img
                    src={c.imageUrl}
                    alt={c.title}
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-2.5 left-2.5">
                    <CategoryBadge category={c.category} />
                  </div>
                  <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                    <StatusBadge status={c.status} />
                  </div>
                </div>
              )}

              {/* Card Body */}
              <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  {!c.imageUrl && (
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <CategoryBadge category={c.category} />
                      <StatusBadge status={c.status} />
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-mono font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                      #CP-{c.id.substring(0, 6)}
                    </span>
                    <PriorityBadge priority={c.priority} score={c.priorityScore} />
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-800 transition-colors line-clamp-2">
                    {c.title}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {c.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1 line-clamp-1 max-w-[180px]">
                      <MapPin className="w-3 h-3 text-emerald-700 shrink-0" />
                      {c.area}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Upvote & Action Row */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      id={`upvote-btn-${c.id}`}
                      onClick={(e) => handleUpvote(c.id, e)}
                      disabled={upvotingIds.has(c.id)}
                      className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-2xs ${
                        c.hasUpvoted
                          ? 'bg-[#01411C] text-white border border-emerald-900'
                          : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200'
                      }`}
                    >
                      <ThumbsUp
                        className={`w-3.5 h-3.5 ${
                          c.hasUpvoted ? 'text-amber-300 fill-amber-300' : 'text-emerald-700'
                        } ${upvotingIds.has(c.id) ? 'animate-bounce' : ''}`}
                      />
                      <span>
                        {c.hasUpvoted ? 'Upvoted' : 'Upvote'} ({c.upvotes})
                      </span>
                    </button>

                    <button
                      id={`view-btn-${c.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/complaints/${c.id}`);
                      }}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 transition-colors"
                      title="View Details"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
