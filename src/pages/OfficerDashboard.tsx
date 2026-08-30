import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { api } from '../services/api';
import { Complaint, OfficerStats } from '../types';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/StatusBadge';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  ShieldCheck,
  Download,
  Search,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertCircle,
  Flame,
  Star,
  FileSpreadsheet,
  Building2,
  ArrowRight,
  ThumbsUp,
  BarChart3,
  ListOrdered,
  Filter,
} from 'lucide-react';

interface OfficerDashboardProps {
  navigate: (path: string) => void;
}

const CATEGORY_COLORS = ['#01411C', '#059669', '#D97706', '#0284C7', '#7C3AED'];
const STATUS_COLORS = ['#D97706', '#0284C7', '#059669'];
const PRIORITY_COLORS = ['#E11D48', '#D97706', '#059669', '#64748B'];

export function OfficerDashboard({ navigate }: OfficerDashboardProps) {
  const { user } = useAuth();
  const { success, error } = useToast();

  const [stats, setStats] = useState<OfficerStats | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'operations' | 'analytics'>('operations');

  // Table filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('priority');

  const [downloadingCsv, setDownloadingCsv] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, complaintsRes] = await Promise.all([
        api.getOfficerStats(),
        api.getComplaints({
          search: search || undefined,
          category: categoryFilter !== 'All' ? categoryFilter : undefined,
          status: statusFilter !== 'All' ? statusFilter : undefined,
          priority: priorityFilter !== 'All' ? priorityFilter : undefined,
          sortBy,
        }),
      ]);

      setStats(statsRes.stats);
      setComplaints(complaintsRes.complaints);
    } catch (err: any) {
      error(err.message || 'Failed to load officer dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [categoryFilter, statusFilter, priorityFilter, sortBy]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDashboardData();
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const handleExportCsv = async () => {
    setDownloadingCsv(true);
    try {
      await api.downloadComplaintsCSV({
        search,
        category: categoryFilter,
        status: statusFilter,
        priority: priorityFilter,
      });
      success('Complaints CSV successfully downloaded');
    } catch (err: any) {
      error(err.message || 'Failed to download CSV');
    } finally {
      setDownloadingCsv(false);
    }
  };

  // Prepare chart datasets
  const categoryChartData = stats?.categoryCounts
    ? Object.entries(stats.categoryCounts).map(([name, count]) => ({
        name,
        count: Number(count),
      }))
    : [];

  const areaChartData = stats?.areaCounts
    ? Object.entries(stats.areaCounts)
        .map(([name, count]) => ({
          name: name.length > 18 ? name.substring(0, 18) + '...' : name,
          count: Number(count),
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 7)
    : [];

  const statusChartData = stats?.statusCounts
    ? [
        { name: 'Pending', value: stats.statusCounts['Pending'] || 0 },
        { name: 'In Progress', value: stats.statusCounts['In Progress'] || 0 },
        { name: 'Resolved', value: stats.statusCounts['Resolved'] || 0 },
      ]
    : [];

  const priorityChartData = stats?.priorityCounts
    ? [
        { name: 'CRITICAL', value: stats.priorityCounts['CRITICAL'] || 0 },
        { name: 'HIGH', value: stats.priorityCounts['HIGH'] || 0 },
        { name: 'MEDIUM', value: stats.priorityCounts['MEDIUM'] || 0 },
        { name: 'LOW', value: stats.priorityCounts['LOW'] || 0 },
      ]
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Officer Command Header - Pakistan Deep Green & Gold */}
      <div className="bg-gradient-to-r from-[#01411C] via-[#043318] to-[#022813] rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 border-2 border-[#D4AF37]/60">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
              حکومتِ پاکستان • MUNICIPAL OFFICER COMMAND CONSOLE
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            Grievance Redressal & Operations Management
          </h1>
          <p className="text-xs text-emerald-100/90 max-w-2xl">
            Triage civic grievances, assign municipal engineering crews, verify on-ground resolution, and monitor ward-level performance metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            id="officer-export-csv-top-btn"
            onClick={handleExportCsv}
            disabled={downloadingCsv}
            className="px-4 py-2 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-[#01411C] font-bold text-xs sm:text-sm rounded-lg shadow-sm flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4 text-[#01411C]" />
            <span>{downloadingCsv ? 'Exporting...' : 'Export Records (CSV)'}</span>
          </button>

          <button
            onClick={fetchDashboardData}
            title="Refresh All"
            className="p-2 bg-[#032B16] hover:bg-[#065F46] border border-emerald-700/80 rounded-lg text-emerald-200 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Metric Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
        {/* Total */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-emerald-900/10 shadow-sm flex flex-col justify-between">
          <p className="text-[11px] font-bold text-slate-500 uppercase mb-1">
            Total Pending
          </p>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-extrabold text-slate-900">
              {stats?.pending || 0}
            </span>
            <span className="text-xs text-amber-700 font-bold bg-amber-50 px-1.5 py-0.5 rounded">Queue</span>
          </div>
        </div>

        {/* Critical */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-emerald-900/10 shadow-sm flex flex-col justify-between">
          <p className="text-[11px] font-bold text-rose-700 uppercase mb-1">
            Critical
          </p>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-extrabold text-rose-700">
              {stats?.critical || 0}
            </span>
            <span className="text-xs text-rose-800 font-bold bg-rose-50 px-1.5 py-0.5 rounded">Urgent</span>
          </div>
        </div>

        {/* High */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-emerald-900/10 shadow-sm flex flex-col justify-between">
          <p className="text-[11px] font-bold text-amber-700 uppercase mb-1">
            High Priority
          </p>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-extrabold text-amber-700">
              {stats?.high || 0}
            </span>
            <span className="text-xs text-amber-800 font-bold bg-amber-50 px-1.5 py-0.5 rounded">Escalated</span>
          </div>
        </div>

        {/* In Progress */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-emerald-900/10 shadow-sm flex flex-col justify-between">
          <p className="text-[11px] font-bold text-sky-700 uppercase mb-1">
            In Progress
          </p>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-extrabold text-sky-700">
              {stats?.inProgress || 0}
            </span>
            <span className="text-xs text-sky-800 font-bold bg-sky-50 px-1.5 py-0.5 rounded">Field Crew</span>
          </div>
        </div>

        {/* Resolved */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-emerald-900/10 shadow-sm flex flex-col justify-between">
          <p className="text-[11px] font-bold text-emerald-800 uppercase mb-1">
            Resolved
          </p>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-extrabold text-emerald-700">
              {stats?.resolved || 0}
            </span>
            <span className="text-xs text-emerald-900 font-bold bg-emerald-100 px-1.5 py-0.5 rounded">Done</span>
          </div>
        </div>

        {/* Total Logged */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-emerald-900/10 shadow-sm flex flex-col justify-between">
          <p className="text-[11px] font-bold text-slate-500 uppercase mb-1">
            Total Tickets
          </p>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-extrabold text-slate-900">
              {stats?.total || 0}
            </span>
            <span className="text-xs text-slate-600 font-bold bg-slate-100 px-1.5 py-0.5 rounded">All Wards</span>
          </div>
        </div>

        {/* Satisfaction */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-emerald-900/10 shadow-sm flex flex-col justify-between">
          <p className="text-[11px] font-bold text-amber-700 uppercase mb-1">
            Citizen Rating
          </p>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-extrabold text-amber-600">
              {stats && stats.feedbackCount > 0 ? stats.averageSatisfaction : '5.0'}
              <span className="text-xs text-slate-400 font-normal"> / 5</span>
            </span>
            <Star className="w-4 h-4 text-amber-400 fill-amber-400 mb-1" />
          </div>
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <button
            id="tab-operations-btn"
            onClick={() => setActiveTab('operations')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === 'operations'
                ? 'bg-[#01411C] text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-emerald-50 border border-slate-200'
            }`}
          >
            <ListOrdered className="w-4 h-4" />
            <span>High Priority Operations Queue ({complaints.length})</span>
          </button>

          <button
            id="tab-analytics-btn"
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === 'analytics'
                ? 'bg-[#01411C] text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-emerald-50 border border-slate-200'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Ward & Category Analytics</span>
          </button>
        </div>

        <button
          onClick={handleExportCsv}
          disabled={downloadingCsv}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-950 bg-white hover:bg-emerald-50 border border-emerald-300 rounded-lg transition-colors shadow-2xs"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Operations Table */}
      {activeTab === 'operations' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="bg-white p-4 rounded-xl border border-emerald-900/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5 pointer-events-none" />
              <input
                id="officer-table-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID, Citizen, Locality..."
                className="w-full text-xs sm:text-sm pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none transition-all"
              />
            </div>

            {/* Dropdowns */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                id="officer-category-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-700 outline-none"
              >
                <option value="All">All Categories</option>
                <option value="Road">Roads</option>
                <option value="Garbage">Sanitation</option>
                <option value="Water">Water</option>
                <option value="Electricity">Electricity</option>
                <option value="Other">Other</option>
              </select>

              <select
                id="officer-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-700 outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>

              <select
                id="officer-priority-filter"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-700 outline-none"
              >
                <option value="All">All Priorities</option>
                <option value="CRITICAL">CRITICAL</option>
                <option value="HIGH">HIGH</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="LOW">LOW</option>
              </select>

              <select
                id="officer-sort-filter"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-700 outline-none"
              >
                <option value="priority">Priority First</option>
                <option value="upvotes">Most Upvoted</option>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-white rounded-xl border border-emerald-900/10 shadow-sm overflow-hidden flex flex-col">
            <div className="px-6 py-3.5 border-b border-slate-100 flex items-center justify-between bg-[#F7FAF8]">
              <h2 className="font-bold text-sm text-emerald-950">High Priority Dispatch Queue</h2>
              <span className="text-xs text-slate-500 font-medium">Showing {complaints.length} records</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="bg-slate-50 sticky top-0 border-b border-slate-200">
                  <tr className="text-slate-500 text-[11px] uppercase tracking-wider">
                    <th className="px-6 py-3 font-bold">ID</th>
                    <th className="px-6 py-3 font-bold">Complaint Title</th>
                    <th className="px-6 py-3 font-bold">Location / Ward</th>
                    <th className="px-6 py-3 font-bold">Priority Score</th>
                    <th className="px-6 py-3 font-bold">Status</th>
                    <th className="px-6 py-3 font-bold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-slate-400">
                        Loading municipal queue...
                      </td>
                    </tr>
                  ) : complaints.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-slate-400">
                        No complaints match your query filters.
                      </td>
                    </tr>
                  ) : (
                    complaints.map((c) => (
                      <tr
                        key={c.id}
                        id={`officer-row-${c.id}`}
                        className="hover:bg-emerald-50/40 transition-colors"
                      >
                        <td className="px-6 py-4 text-xs font-mono text-slate-500 whitespace-nowrap">
                          #CP-{c.id.substring(0, 6)}
                        </td>

                        <td className="px-6 py-4 max-w-sm">
                          <button
                            onClick={() => navigate(`/officer/review/${c.id}`)}
                            className="font-bold text-slate-900 hover:text-emerald-800 text-left line-clamp-1 block text-sm"
                          >
                            {c.title}
                          </button>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            {c.category} • By {c.userName || 'Citizen'} • {new Date(c.createdAt).toLocaleDateString()}
                          </p>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">
                          {c.area}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900 font-mono">
                              {c.priorityScore || c.upvotes * 2}
                            </span>
                            <PriorityBadge priority={c.priority} score={c.priorityScore} showScore={false} />
                          </div>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          <StatusBadge status={c.status} />
                        </td>

                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <button
                            id={`officer-review-btn-${c.id}`}
                            onClick={() => navigate(`/officer/review/${c.id}`)}
                            className="text-emerald-800 font-bold text-xs hover:underline hover:text-emerald-950 transition-colors inline-flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-md border border-emerald-200"
                          >
                            <span>Review Ticket</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer Pagination */}
            <div className="p-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium px-6 bg-slate-50/50">
              <span>Showing {complaints.length} records</span>
              <div className="flex gap-1">
                <button className="px-2.5 py-1 border border-slate-200 rounded-md bg-white hover:bg-slate-50 text-slate-700 font-medium">Prev</button>
                <button className="px-2.5 py-1 bg-[#01411C] text-white rounded-md font-bold">1</button>
                <button className="px-2.5 py-1 border border-slate-200 rounded-md bg-white hover:bg-slate-50 text-slate-700 font-medium">Next</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Analytics View */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Category Breakdown */}
            <div className="bg-white p-6 rounded-xl border border-emerald-900/10 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-emerald-950 uppercase tracking-wider">
                  Complaints by Category
                </h3>
                <span className="text-xs text-slate-400">Total volume</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#01411C" radius={[4, 4, 0, 0]}>
                      {categoryChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Status Breakdown Donut */}
            <div className="bg-white p-6 rounded-xl border border-emerald-900/10 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-emerald-950 uppercase tracking-wider">
                  Status Distribution
                </h3>
                <span className="text-xs text-slate-400">Resolution pipeline</span>
              </div>
              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {statusChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={STATUS_COLORS[index % STATUS_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 3: Top Hotspot Localities */}
            <div className="bg-white p-6 rounded-xl border border-emerald-900/10 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-emerald-950 uppercase tracking-wider">
                  Top Hotspot Localities / Wards
                </h3>
                <span className="text-xs text-slate-400">Grievance density</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={areaChartData} layout="vertical" margin={{ top: 5, right: 20, left: 30, bottom: 5 }}>
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#01411C" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 4: Priority Breakdown */}
            <div className="bg-white p-6 rounded-xl border border-emerald-900/10 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-emerald-950 uppercase tracking-wider">
                  Priority Breakdown (Algorithmic)
                </h3>
                <span className="text-xs text-slate-400">Urgency tiers</span>
              </div>
              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={priorityChartData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {priorityChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PRIORITY_COLORS[index % PRIORITY_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
