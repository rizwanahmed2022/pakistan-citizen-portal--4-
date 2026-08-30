import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { OfficialLogo } from '../components/OfficialLogo';
import { ArrowRight, Lock, Mail, ShieldCheck } from 'lucide-react';

interface LoginPageProps {
  navigate: (path: string) => void;
}

export function LoginPage({ navigate }: LoginPageProps) {
  const { login } = useAuth();
  const { success, error } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      error('Please enter both CNIC/email address and password');
      return;
    }

    setLoading(true);
    try {
      const user = await login(email, password);
      success(`Welcome back, ${user.name}!`);
      if (user.role === 'officer') {
        navigate('/officer/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      error(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#F7FAF8]">
      <div className="max-w-md w-full space-y-6">
        {/* Header with Official Pakistan Crest */}
        <div className="text-center flex flex-col items-center space-y-2">
          <OfficialLogo size="xl" showText={false} />
          <h1 className="text-xl sm:text-2xl font-extrabold text-emerald-950 tracking-tight">
            Pakistan Citizen Portal
          </h1>
          <p className="text-xs text-emerald-800 font-medium">
            حکومتِ پاکستان • Official Municipal Grievance Redressal
          </p>
        </div>

        {/* Main Login Form */}
        <div className="bg-white py-6 px-6 sm:px-8 rounded-xl shadow-sm border border-emerald-900/10">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Email / CNIC Registered ID
              </label>
              <div className="relative">
                <input
                  id="login-email-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your registered email / CNIC"
                  className="w-full text-xs sm:text-sm pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-700 focus:bg-white outline-none transition-all"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password-input"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full text-xs sm:text-sm pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-700 focus:bg-white outline-none transition-all"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              </div>
            </div>

            <button
              type="submit"
              id="login-submit-btn"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-[#01411C] hover:bg-[#045525] disabled:opacity-50 text-white text-xs sm:text-sm font-bold shadow-xs flex items-center justify-center gap-1.5 transition-colors mt-2"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In to Portal'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-4 pt-3 border-t border-slate-100 text-center text-xs text-slate-500 flex flex-col items-center justify-center gap-2">
            <div className="flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>PMDU Secured Official Citizen Authentication</span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/signup')}
              className="text-emerald-700 font-semibold hover:text-emerald-900"
            >
              Create a new citizen account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
