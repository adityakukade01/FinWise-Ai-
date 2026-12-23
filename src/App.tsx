import React, { Component, Suspense, lazy } from 'react';
import { MotionConfig } from 'framer-motion';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { Layout } from './components/Layout';
import { ToastContainer } from './components/ToastContainer';
import { ConfirmModal } from './components/ConfirmModal';
import { TransactionModal } from './components/TransactionModal';
import { SheetsSyncModal } from './components/SheetsSyncModal';

// Lazy-loaded pages for optimal bundle splitting
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Planner = lazy(() => import('./pages/Planner'));
const Transactions = lazy(() => import('./pages/Transactions'));
const Budget = lazy(() => import('./pages/Budget'));
const Goals = lazy(() => import('./pages/Goals'));
const Learn = lazy(() => import('./pages/Learn'));
const MarketPulse = lazy(() => import('./pages/MarketPulse'));
const SipCalculator = lazy(() => import('./pages/SipCalculator'));
const Coach = lazy(() => import('./pages/Coach'));
const Challenges = lazy(() => import('./pages/Challenges'));

const PageSkeleton: React.FC = () => (
  <div className="space-y-4 animate-pulse" aria-label="Loading page">
    <div className="h-28 rounded-2xl bg-white/[0.06]" />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-28 rounded-2xl bg-white/[0.05]" />
      ))}
    </div>
    <div className="h-64 rounded-2xl bg-white/[0.05]" />
  </div>
);

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#071426] text-[#F8FAFC]">
          <div className="glass-card p-6 max-w-md text-center space-y-3">
            <h1 className="text-lg font-semibold">Something went wrong</h1>
            <p className="text-xs text-[#94A3B8]">
              Please reload the page to restore your FinWise AI workspace.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-5 rounded-xl bg-[#38BDF8] text-[#071426] text-sm font-semibold"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const PageRouter: React.FC = () => {
  const { activePage } = useFinance();

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard />;
      case 'planner':
        return <Planner />;
      case 'transactions':
        return <Transactions />;
      case 'budget':
        return <Budget />;
      case 'goals':
        return <Goals />;
      case 'learn':
        return <Learn />;
      case 'market':
        return <MarketPulse />;
      case 'sip':
        return <SipCalculator />;
      case 'coach':
        return <Coach />;
      case 'challenges':
        return <Challenges />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout>
      <Suspense fallback={<PageSkeleton />}>{renderPage()}</Suspense>
    </Layout>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <FinanceProvider>
          <PageRouter />
          <TransactionModal />
          <SheetsSyncModal />
          <ConfirmModal />
          <ToastContainer />
        </FinanceProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
