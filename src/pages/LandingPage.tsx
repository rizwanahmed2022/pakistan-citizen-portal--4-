import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Complaint } from '../types';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/StatusBadge';
import {
  Building2,
  PlusCircle,
  Radio,
  ShieldCheck,
  ArrowRight,
  ThumbsUp,
  MapPin,
  Flame,
  Award,
  CheckCircle2,
  Inbox,
  Clock,
  CheckSquare,
  Users,
} from 'lucide-react';

interface LandingPageProps {
  navigate: (path: string) => void;
}

export function LandingPage({ navigate }: LandingPageProps) {
  const { isAuthenticated } = useAuth();
  const [recentComplaints, setRecentComplaints] = useState<Complaint[]>([]);
  const [stats, setStats] = useState<{
    total: number;
    pending: number;
    inProgress: number;
    resolved: number;
    critical: number;
    averageSatisfaction: number;
    feedbackCount: number;
    actionRate: string;
    topAlert: Complaint | null;
  } | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [complaintsData, statsData] = await Promise.all([
          api.getComplaints({ sortBy: 'newest' }),
          api.getPublicStats().catch(() => null),
        ]);
        setRecentComplaints(complaintsData.complaints.slice(0, 4));
        if (statsData) {
          setStats(statsData);
        }
      } catch (err) {
        console.error('Error fetching dynamic landing page data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-[#F7FAF8]">
      {/* Hero Section - Official Pakistan Deep Green (#01411C) */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#01411C] via-[#043318] to-[#022813] text-white pt-14 pb-20 px-4 sm:px-6 lg:px-8 border-b-4 border-[#D4AF37]">
        {/* Subtle crescent star pattern overlay */}
        <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#d4af37_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-900/80 border border-[#D4AF37]/50 text-amber-300 text-xs font-semibold shadow-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>حکومتِ پاکستان • OFFICIAL CITIZEN COMPLAINT REDRESSAL</span>
              </div>

              <div className="space-y-2">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-white">
                  Voice of the Citizen. <br />
                  <span className="text-amber-300">
                    Transparent Municipal Governance.
                  </span>
                </h1>
                <p className="text-sm font-serif text-emerald-200" style={{ direction: 'rtl' }}>
                  عوام کی شکایات کا فوری اور شفاف ازالہ — پاکستان سٹیزن پورٹل
                </p>
              </div>

              <p className="text-sm sm:text-base text-emerald-100/90 max-w-2xl leading-relaxed">
                Report local civic problems such as road potholes, sanitation overflow, WASA water disruptions, and electric hazards. Track real-time municipal actions with transparent priority scoring, officer dispatch logs, and citizen resolution feedback.
              </p>

              {/* Call to Actions */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
                <button
                  id="hero-report-btn"
                  onClick={() => navigate('/complaints/new')}
                  className="px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#01411C] font-bold text-sm shadow-md flex items-center gap-2 transition-all hover:scale-[1.02]"
                >
                  <PlusCircle className="w-4 h-4 text-[#01411C]" />
                  <span>Report Civic Issue</span>
                </button>

                <button
                  id="hero-browse-btn"
                  onClick={() => navigate('/complaints')}
                  className="px-5 py-2.5 rounded-lg bg-[#032B16] hover:bg-[#065F46] text-white font-medium text-sm border border-emerald-700 flex items-center gap-2 transition-colors"
                >
                  <Radio className="w-4 h-4 text-amber-300" />
                  <span>Browse Grievance Feed</span>
                </button>

                {!isAuthenticated && (
                  <button
                    id="hero-login-btn"
                    onClick={() => navigate('/login')}
                    className="px-4 py-2.5 rounded-lg bg-transparent hover:bg-emerald-950/80 text-emerald-200 font-medium text-sm border border-emerald-600/60 transition-colors"
                  >
                    Citizen / Officer Login
                  </button>
                )}
              </div>
            </div>

            {/* Right Card / Live Grievance Ticker */}
            <div className="lg:col-span-5">
              <div className="bg-[#032B16]/95 rounded-2xl border-2 border-[#D4AF37]/60 p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-emerald-800 text-xs">
                  <div className="flex items-center gap-2 text-amber-300 font-bold">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>LIVE PMDU CIVIC DISPATCH</span>
                  </div>
                  <span className="text-emerald-300 font-mono text-[11px]">Real-Time Sync</span>
                </div>

                {/* Micro Metric Grid */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-[#021F10] p-3 rounded-xl border border-emerald-800/80 text-center">
                    <div className="text-xl font-bold text-white">
                      {stats ? stats.actionRate : '100%'}
                    </div>
                    <div className="text-[10px] text-emerald-300 uppercase font-medium">
                      Action Rate
                    </div>
                  </div>
                  <div className="bg-[#021F10] p-3 rounded-xl border border-emerald-800/80 text-center">
                    <div className="text-xl font-bold text-amber-300">
                      {stats ? stats.total : 0}
                    </div>
                    <div className="text-[10px] text-emerald-300 uppercase font-medium">
                      Total Tickets
                    </div>
                  </div>
                  <div className="bg-[#021F10] p-3 rounded-xl border border-emerald-800/80 text-center">
                    <div className="text-xl font-bold text-emerald-300">
                      {stats && stats.feedbackCount > 0 ? `${stats.averageSatisfaction} / 5` : '5.0 / 5'}
                    </div>
                    <div className="text-[10px] text-emerald-300 uppercase font-medium">
                      Satisfaction
                    </div>
                  </div>
                </div>

                {/* Live Priority Spotlight */}
                {stats?.topAlert ? (
                  <div className="bg-[#011B0C] p-3.5 rounded-xl border border-emerald-800/90 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-rose-400 font-bold flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5" /> Urgent Priority Alert
                      </span>
                      <span className="text-emerald-300 text-[10px]">{stats.topAlert.area}</span>
                    </div>
                    <div className="text-xs text-slate-100 line-clamp-2">
                      {stats.topAlert.title}
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-emerald-900 text-[11px] text-emerald-300">
                      <span>{stats.topAlert.upvotes} Citizen Upvotes</span>
                      <span className="text-amber-300 font-semibold">{stats.topAlert.status}</span>
                    </div>
                  </div>
                ) : (
                  <div className="bg-[#011B0C] p-3.5 rounded-xl border border-emerald-800/90 space-y-1 text-center">
                    <div className="text-xs text-amber-300 font-bold flex items-center justify-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Municipal Portal Active</span>
                    </div>
                    <p className="text-[11px] text-emerald-200">
                      Civic dispatch ready. Citizens can report grievances anytime.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold border border-emerald-300">
            <span>PUBLIC REDRESSAL PIPELINE</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 tracking-tight">
            How Pakistan Citizen Portal Works
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            A transparent 4-stage pipeline connecting citizen vigilance directly to municipal authorities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          {/* Step 1 */}
          <div className="bg-white p-5 rounded-xl border border-emerald-900/10 shadow-sm hover:border-emerald-600 transition-colors group">
            <div className="w-9 h-9 rounded-lg bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-900 font-extrabold text-sm mb-3 group-hover:bg-[#01411C] group-hover:text-white transition-colors">
              01
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-1.5">1. Report Civic Problem</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Upload photos, select category (Roads, WASA Water, Sanitation, Power), and pinpoint locality. Instant duplicate detection prevents repeat entries.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-white p-5 rounded-xl border border-emerald-900/10 shadow-sm hover:border-emerald-600 transition-colors group">
            <div className="w-9 h-9 rounded-lg bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-900 font-extrabold text-sm mb-3 group-hover:bg-amber-600 group-hover:text-white transition-colors">
              02
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-1.5">2. Citizen Upvoting</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Neighbors upvote shared civic issues. Our algorithmic priority formula{' '}
              <code className="text-[10px] bg-emerald-50 px-1 py-0.5 rounded font-mono text-emerald-900 font-bold border border-emerald-200">
                Upvotes×2 + Days
              </code>{' '}
              elevates critical concerns.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-white p-5 rounded-xl border border-emerald-900/10 shadow-sm hover:border-emerald-600 transition-colors group">
            <div className="w-9 h-9 rounded-lg bg-emerald-800 border border-emerald-900 flex items-center justify-center text-white font-extrabold text-sm mb-3">
              03
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-1.5">3. Officer Dispatch</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Municipal officers review prioritized complaints, update resolution statuses, and record official departmental remarks.
            </p>
          </div>

          {/* Step 4 */}
          <div className="bg-white p-5 rounded-xl border border-emerald-900/10 shadow-sm hover:border-emerald-600 transition-colors group">
            <div className="w-9 h-9 rounded-lg bg-emerald-100 border border-emerald-400 flex items-center justify-center text-emerald-800 font-extrabold text-sm mb-3">
              04
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-1.5">4. Citizen Feedback</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Once resolved, citizens rate work quality and promptness, driving municipal officer accountability and performance records.
            </p>
          </div>
        </div>
      </section>

      {/* Complaint Categories */}
      <section className="bg-emerald-50/60 py-14 px-4 sm:px-6 lg:px-8 border-y border-emerald-900/10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-xl sm:text-2xl font-extrabold text-emerald-950 tracking-tight">
              Municipal Service Departments
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Select any civic sector to report or browse existing community complaints
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {[
              {
                name: 'Road',
                desc: 'Potholes, broken asphalt, damaged footpath & curbs',
                color: 'text-amber-800 bg-amber-50 border-amber-300',
              },
              {
                name: 'Garbage',
                desc: 'Solid waste overflow, illegal dump yards & sweeping',
                color: 'text-emerald-800 bg-emerald-50 border-emerald-300',
              },
              {
                name: 'Water',
                desc: 'WASA pipeline bursts, contaminated supply & low pressure',
                color: 'text-cyan-800 bg-cyan-50 border-cyan-300',
              },
              {
                name: 'Electricity',
                desc: 'DISCO power tripping, sparking transformer & streetlights',
                color: 'text-yellow-800 bg-yellow-50 border-yellow-300',
              },
              {
                name: 'Other',
                desc: 'Parks, encroachments, drainage & stray animals',
                color: 'text-teal-800 bg-teal-50 border-teal-300',
              },
            ].map((cat) => (
              <button
                key={cat.name}
                id={`landing-cat-${cat.name.toLowerCase()}`}
                onClick={() => navigate(`/complaints?category=${cat.name}`)}
                className="bg-white p-4 rounded-xl border border-emerald-900/10 text-left hover:border-emerald-600 hover:shadow-md transition-all group"
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs mb-2.5 border ${cat.color}`}
                >
                  {cat.name.charAt(0)}
                </div>
                <div className="font-bold text-sm text-slate-900 group-hover:text-emerald-800 transition-colors">
                  {cat.name}
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{cat.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Complaints Preview Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-900 text-xs font-bold border border-emerald-200">
              <span>LIVE TRANSPARENCY</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-emerald-950 tracking-tight mt-1">
              Recent Public Grievances
            </h2>
          </div>

          <button
            id="view-all-complaints-btn"
            onClick={() => navigate('/complaints')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-emerald-950"
          >
            <span>View All Public Grievances</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-40 bg-emerald-50/50 animate-pulse rounded-xl border border-emerald-200" />
            ))}
          </div>
        ) : recentComplaints.length === 0 ? (
          <div className="bg-white rounded-2xl border border-emerald-900/10 p-10 text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-[#01411C]">
              <Inbox className="w-6 h-6" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h3 className="text-base font-bold text-emerald-950">No Grievances Logged Yet</h3>
              <p className="text-xs text-slate-500">
                Be the first citizen to report a civic issue in your ward or sector. Your report will be immediately dispatched to municipal officers.
              </p>
            </div>
            <button
              onClick={() => navigate('/complaints/new')}
              className="px-4 py-2 rounded-lg bg-[#01411C] hover:bg-[#032B16] text-white font-bold text-xs inline-flex items-center gap-2 shadow-xs transition-colors"
            >
              <PlusCircle className="w-4 h-4 text-amber-300" />
              <span>Report First Grievance</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {recentComplaints.map((c) => (
              <div
                key={c.id}
                id={`recent-complaint-${c.id}`}
                onClick={() => navigate(`/complaints/${c.id}`)}
                className="bg-white rounded-xl border border-emerald-900/10 p-5 shadow-sm hover:border-emerald-600 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CategoryBadge category={c.category} />
                      <PriorityBadge priority={c.priority} score={c.priorityScore} />
                    </div>
                    <StatusBadge status={c.status} />
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 line-clamp-1 hover:text-emerald-800">
                    {c.title}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {c.description}
                  </p>
                </div>

                <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-emerald-600" />
                    {c.area}
                  </span>

                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 text-emerald-800 font-bold">
                      <ThumbsUp className="w-3 h-3 text-emerald-700" />
                      {c.upvotes}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Citizen Charter & Municipal Transparency Section */}
      <section className="bg-gradient-to-r from-[#01411C] to-[#043318] text-white py-14 px-4 sm:px-6 lg:px-8 border-t-2 border-[#D4AF37]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-900 border border-amber-400/50 text-amber-300 text-xs font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>CITIZEN CHARTER & PUBLIC ACCOUNTABILITY</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Direct Administrative Redressal & Verification
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed max-w-xl">
              Every complaint logged into the Pakistan Citizen Portal generates an official tracking record. Municipal engineering departments and civic officers are required to record actionable remarks, verify physical resolution on ground, and receive citizen satisfaction reviews.
            </p>
          </div>

          <div className="lg:col-span-5 bg-[#022813] p-5 rounded-2xl border-2 border-[#D4AF37]/50 space-y-3 text-xs shadow-xl">
            <div className="text-amber-300 uppercase font-bold text-[10px] tracking-wider flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>Core Service Level Commitments</span>
            </div>
            <div className="space-y-2 text-slate-200">
              <div className="flex items-start gap-2 bg-[#011A0C] p-2.5 rounded-lg border border-emerald-800">
                <Clock className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <span>Immediate triage of High and Critical priority reports.</span>
              </div>
              <div className="flex items-start gap-2 bg-[#011A0C] p-2.5 rounded-lg border border-emerald-800">
                <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Mandatory official resolution remarks before ticket closure.</span>
              </div>
              <div className="flex items-start gap-2 bg-[#011A0C] p-2.5 rounded-lg border border-emerald-800">
                <Users className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                <span>Direct 1-5 star citizen rating to evaluate departmental performance.</span>
              </div>
            </div>
            <div className="flex items-center justify-between text-[11px] text-emerald-300 pt-1">
              <span>Prime Minister's Delivery Unit (PMDU)</span>
              <span className="text-amber-300 font-bold">Official Standard</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
