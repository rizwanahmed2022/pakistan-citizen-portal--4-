import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';
import { api } from '../services/api';
import { OfficialLogo } from './OfficialLogo';
import {
  PlusCircle,
  LayoutDashboard,
  FileText,
  ShieldCheck,
  LogOut,
  User as UserIcon,
  RotateCcw,
  Sparkles,
  Menu,
  X,
  Radio,
  Building,
} from 'lucide-react';

interface NavbarProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export function Navbar({ currentPath, navigate }: NavbarProps) {
  const { user, isAuthenticated, isOfficer, isCitizen, logout, quickLogin } = useAuth();
  const { success, error, info } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoDropdownOpen, setDemoDropdownOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleQuickSwitch = async (role: 'citizen' | 'officer') => {
    setDemoDropdownOpen(false);
    setMobileMenuOpen(false);
    try {
      const u = await quickLogin(role);
      success(`Switched session to ${u.name} (${role.toUpperCase()})`);
      if (role === 'officer') {
        navigate('/officer/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      error(err.message || 'Quick login failed');
    }
  };

  const handleResetData = async () => {
    if (!window.confirm('Reset civic portal database back to fresh demo records?')) return;
    setResetting(true);
    try {
      await api.resetDemoData();
      success('Database successfully reset to standard demo dataset');
      setTimeout(() => {
        window.location.reload();
      }, 600);
    } catch (err: any) {
      error('Failed to reset dataset: ' + err.message);
      setResetting(false);
    }
  };

  const navLinkClass = (path: string) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
      currentPath === path
        ? 'bg-emerald-50 text-emerald-900 border border-emerald-200/80 font-bold shadow-2xs'
        : 'text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/50'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-emerald-900/10 shadow-xs">
      {/* Top Official Government Banner - Pakistan Deep Green */}
      <div className="bg-[#01411C] text-emerald-100 text-xs py-1.5 px-4 sm:px-6 border-b border-[#045525]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-300"></span>
            </span>
            <span className="font-bold text-white tracking-wide">حکومتِ پاکستان</span>
            <span className="text-emerald-300 font-medium hidden sm:inline">• Government of Pakistan Public Grievance Portal</span>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick Demo Switcher */}
            <div className="relative">
              <button
                id="demo-switcher-btn"
                onClick={() => setDemoDropdownOpen(!demoDropdownOpen)}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#032B16] hover:bg-[#065F46] text-amber-300 text-[11px] font-medium transition-colors border border-emerald-700/60"
              >
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>Demo Switcher</span>
              </button>

              {demoDropdownOpen && (
                <div
                  id="demo-dropdown-menu"
                  className="absolute right-0 mt-1 w-60 bg-[#032B16] text-emerald-100 rounded-lg shadow-xl border border-emerald-800 py-1.5 z-50 text-xs"
                >
                  <div className="px-3 py-1 font-semibold text-emerald-400 text-[10px] uppercase tracking-wider">
                    Instant Demo Accounts
                  </div>
                  <button
                    id="quick-login-citizen"
                    onClick={() => handleQuickSwitch('citizen')}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#065F46] flex items-center justify-between text-white"
                  >
                    <span>Citizen (Tariq Mehmood)</span>
                    <span className="text-[10px] px-1.5 py-0.5 bg-emerald-950 text-emerald-300 rounded border border-emerald-800 font-bold">
                      Citizen
                    </span>
                  </button>
                  <button
                    id="quick-login-officer"
                    onClick={() => handleQuickSwitch('officer')}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#065F46] flex items-center justify-between text-white"
                  >
                    <span>Admin Officer (Municipal Corp.)</span>
                    <span className="text-[10px] px-1.5 py-0.5 bg-amber-950 text-amber-300 rounded border border-amber-700/60 font-bold">
                      Officer
                    </span>
                  </button>
                  <div className="border-t border-emerald-800/80 my-1"></div>
                  <button
                    id="reset-demo-data-btn"
                    onClick={handleResetData}
                    disabled={resetting}
                    className="w-full text-left px-3 py-1.5 text-amber-300 hover:bg-[#065F46] flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{resetting ? 'Resetting...' : 'Reset Demo Records'}</span>
                  </button>
                </div>
              )}
            </div>

            <span className="hidden sm:inline text-emerald-700">|</span>
            <span className="hidden sm:inline text-[11px] text-emerald-200 font-medium">
              Helpline: <strong className="text-white">1334 (PMDU)</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo with Official Crest */}
          <div className="flex items-center gap-6">
            <button
              id="brand-logo-btn"
              onClick={() => navigate('/')}
              className="flex items-center gap-2.5 text-left group focus:outline-none"
            >
              <OfficialLogo size="md" />
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1">
              <button
                id="nav-link-home"
                onClick={() => navigate('/')}
                className={navLinkClass('/')}
              >
                Home
              </button>

              <button
                id="nav-link-feed"
                onClick={() => navigate('/complaints')}
                className={navLinkClass('/complaints')}
              >
                <Radio className="w-4 h-4 text-emerald-700" />
                <span>Public Grievances</span>
              </button>

              {/* Citizen specific links */}
              {isAuthenticated && isCitizen && (
                <>
                  <button
                    id="nav-link-dashboard"
                    onClick={() => navigate('/dashboard')}
                    className={navLinkClass('/dashboard')}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Citizen Dashboard</span>
                  </button>
                  <button
                    id="nav-link-mine"
                    onClick={() => navigate('/complaints/mine')}
                    className={navLinkClass('/complaints/mine')}
                  >
                    <FileText className="w-4 h-4" />
                    <span>My Complaints</span>
                  </button>
                </>
              )}

              {/* Officer specific links */}
              {isAuthenticated && isOfficer && (
                <button
                  id="nav-link-officer-dash"
                  onClick={() => navigate('/officer/dashboard')}
                  className={navLinkClass('/officer/dashboard')}
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>Officer Portal</span>
                </button>
              )}
            </nav>
          </div>

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {/* Report Issue button for Citizens */}
                {isCitizen && (
                  <button
                    id="nav-report-btn"
                    onClick={() => navigate('/complaints/new')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#01411C] hover:bg-[#045525] text-white text-sm font-semibold shadow-xs transition-colors border border-emerald-800"
                  >
                    <PlusCircle className="w-4 h-4 text-amber-300" />
                    <span>File New Complaint</span>
                  </button>
                )}

                {/* Officer Direct Switch to Dashboard */}
                {isOfficer && (
                  <button
                    id="nav-officer-btn"
                    onClick={() => navigate('/officer/dashboard')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#01411C] hover:bg-[#045525] text-white text-sm font-semibold shadow-xs transition-colors border border-emerald-800"
                  >
                    <ShieldCheck className="w-4 h-4 text-amber-300" />
                    <span>Officer Dashboard</span>
                  </button>
                )}

                {/* User Info & Role Badge */}
                <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-900 font-bold text-xs">
                    {user?.name?.charAt(0) || <UserIcon className="w-4 h-4" />}
                  </div>
                  <div className="text-left hidden lg:block">
                    <div className="text-xs font-semibold text-slate-800 leading-tight">
                      {user?.name}
                    </div>
                    <div className="flex items-center gap-1">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                          isOfficer
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        }`}
                      >
                        {isOfficer ? 'MUNICIPAL OFFICER' : 'VERIFIED CITIZEN'}
                      </span>
                    </div>
                  </div>

                  <button
                    id="logout-btn"
                    onClick={() => {
                      logout();
                      info('You have logged out');
                      navigate('/');
                    }}
                    title="Sign Out"
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  id="nav-login-btn"
                  onClick={() => navigate('/login')}
                  className="px-4 py-2 rounded-lg bg-[#01411C] hover:bg-[#045525] text-white text-sm font-semibold shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <UserIcon className="w-4 h-4 text-amber-300" />
                  <span>Log In</span>
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden items-center gap-2">
            <button
              id="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-emerald-900 hover:bg-emerald-50"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-2">
          <button
            onClick={() => {
              navigate('/');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-emerald-50"
          >
            Home
          </button>
          <button
            onClick={() => {
              navigate('/complaints');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-emerald-50"
          >
            Public Grievance Feed
          </button>

          {isAuthenticated ? (
            <>
              {isCitizen && (
                <>
                  <button
                    onClick={() => {
                      navigate('/dashboard');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-emerald-50"
                  >
                    Citizen Dashboard
                  </button>
                  <button
                    onClick={() => {
                      navigate('/complaints/mine');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-emerald-50"
                  >
                    My Complaints
                  </button>
                  <button
                    onClick={() => {
                      navigate('/complaints/new');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full text-center px-4 py-2 rounded-lg bg-[#01411C] text-white text-sm font-semibold"
                  >
                    File New Complaint
                  </button>
                </>
              )}

              {isOfficer && (
                <button
                  onClick={() => {
                    navigate('/officer/dashboard');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-emerald-800 bg-emerald-50"
                >
                  Officer Dashboard & Analytics
                </button>
              )}

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="text-xs">
                  <div className="font-semibold text-slate-800">{user?.name}</div>
                  <div className="text-slate-500">{user?.email}</div>
                </div>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                    navigate('/');
                  }}
                  className="px-3 py-1 text-xs text-rose-600 bg-rose-50 rounded-md font-semibold"
                >
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <div className="pt-2">
              <button
                onClick={() => {
                  navigate('/login');
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 text-center text-sm font-semibold text-white bg-[#01411C] hover:bg-[#045525] rounded-lg shadow-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <UserIcon className="w-4 h-4 text-amber-300" />
                <span>Log In</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
