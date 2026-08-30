import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { CitizenDashboard } from './pages/CitizenDashboard';
import { ReportComplaintPage } from './pages/ReportComplaintPage';
import { MyComplaintsPage } from './pages/MyComplaintsPage';
import { PublicFeedPage } from './pages/PublicFeedPage';
import { ComplaintDetailsPage } from './pages/ComplaintDetailsPage';
import { OfficerDashboard } from './pages/OfficerDashboard';
import { OfficerReviewPage } from './pages/OfficerReviewPage';

function Router() {
  const { isAuthenticated, isOfficer, loading } = useAuth();

  // Simple, robust client-side state router supporting browser back/forward and URL params
  const [currentPath, setCurrentPath] = useState<string>(() => {
    const p = window.location.pathname;
    return p === '' ? '/' : p;
  });

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-semibold text-slate-300">Initializing Municipal Services...</span>
        </div>
      </div>
    );
  }

  // Parse path & params
  const pathname = currentPath.split('?')[0];

  // Route matching
  let pageContent = <LandingPage navigate={navigate} />;

  if (pathname === '/' || pathname === '') {
    pageContent = <LandingPage navigate={navigate} />;
  } else if (pathname === '/login') {
    pageContent = <LoginPage navigate={navigate} />;
  } else if (pathname === '/signup') {
    pageContent = <SignupPage navigate={navigate} />;
  } else if (pathname === '/dashboard') {
    if (!isAuthenticated) {
      pageContent = <LoginPage navigate={navigate} />;
    } else if (isOfficer) {
      pageContent = <OfficerDashboard navigate={navigate} />;
    } else {
      pageContent = <CitizenDashboard navigate={navigate} />;
    }
  } else if (pathname === '/complaints') {
    const params = new URLSearchParams(window.location.search);
    const categoryParam = params.get('category') || undefined;
    pageContent = <PublicFeedPage navigate={navigate} initialCategory={categoryParam} />;
  } else if (pathname === '/complaints/new') {
    if (!isAuthenticated) {
      pageContent = <LoginPage navigate={navigate} />;
    } else {
      pageContent = <ReportComplaintPage navigate={navigate} />;
    }
  } else if (pathname === '/complaints/mine') {
    if (!isAuthenticated) {
      pageContent = <LoginPage navigate={navigate} />;
    } else {
      pageContent = <MyComplaintsPage navigate={navigate} />;
    }
  } else if (pathname.startsWith('/complaints/')) {
    const complaintId = pathname.replace('/complaints/', '');
    pageContent = <ComplaintDetailsPage id={complaintId} navigate={navigate} />;
  } else if (pathname === '/officer/dashboard') {
    pageContent = <OfficerDashboard navigate={navigate} />;
  } else if (pathname.startsWith('/officer/review/')) {
    const complaintId = pathname.replace('/officer/review/', '');
    pageContent = <OfficerReviewPage id={complaintId} navigate={navigate} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased selection:bg-blue-600 selection:text-white">
      <Navbar currentPath={pathname} navigate={navigate} />
      <main className="flex-1">{pageContent}</main>
      <Footer navigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Router />
      </AuthProvider>
    </ToastProvider>
  );
}
