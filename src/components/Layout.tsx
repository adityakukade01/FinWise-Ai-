import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  BookOpen,
  Calculator,
  FileSpreadsheet,
  Home,
  MessageSquareText,
  MoreHorizontal,
  PieChart,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  X,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { PageId } from '../types/finance';
import { Logo } from './Logo';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.FC<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'planner', label: 'Pocket Planner', icon: Sparkles },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'budget', label: 'Budget', icon: PieChart },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'market', label: 'Market Pulse', icon: TrendingUp },
  { id: 'sip', label: 'SIP Calculator', icon: Calculator },
  { id: 'coach', label: 'Coach', icon: MessageSquareText },
  { id: 'challenges', label: 'Challenges', icon: Trophy },
];

const MORE_ITEMS = NAV_ITEMS.filter(
  (item) => !['dashboard', 'planner', 'learn'].includes(item.id)
);

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Dashboard',
  planner: 'Pocket Money Planner',
  transactions: 'Transactions',
  budget: 'Budget Tracker',
  goals: 'Savings Goals',
  learn: 'Learn Finance',
  market: 'Market Pulse',
  sip: 'SIP Calculator',
  coach: 'Financial Coach',
  challenges: 'Challenges',
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activePage,
    setActivePage,
    openAddTransaction,
    setSheetsModalOpen,
    googleToken,
    selectedSheet,
    resetDemoData,
    requestConfirm,
  } = useFinance();

  const [moreOpen, setMoreOpen] = useState(false);

  const handleReset = () => {
    setMoreOpen(false);
    requestConfirm({
      title: 'Reset demo data?',
      description:
        'This resets all local transactions, goals, budgets, planner splits, lessons, and challenge check-ins back to the starter student sample data. Your Google Sheet will not be altered.',
      confirmLabel: 'Reset Demo Data',
      tone: 'danger',
      onConfirm: () => {
        resetDemoData();
      },
    });
  };

  const navigateFromDrawer = (id: PageId) => {
    setActivePage(id);
    setMoreOpen(false);
  };

  const isMorePageActive = MORE_ITEMS.some((i) => i.id === activePage);

  return (
    <div className="min-h-screen w-full flex bg-transparent overflow-x-hidden">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 z-30 glass-card-strong border-r border-white/[0.1] border-t-0 border-b-0 border-l-0 rounded-none">
        <div className="px-5 py-5 border-b border-white/[0.08]">
          <button
            type="button"
            onClick={() => setActivePage('dashboard')}
            className="text-left focus-visible:outline-none"
          >
            <Logo />
          </button>
          <p className="mt-2 text-[11px] text-[#94A3B8] leading-snug">
            Your Pocket Money. Your Future. Your Power.
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePage(item.id)}
                className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#38BDF8]/15 text-[#F8FAFC] shadow-[inset_0_0_0_1px_rgba(56,189,248,0.3)]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/[0.05]'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-[#38BDF8]' : 'text-[#94A3B8]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/[0.08] space-y-2">
          <button
            type="button"
            onClick={() => setSheetsModalOpen(true)}
            className={`w-full min-h-[44px] px-3.5 rounded-xl text-sm font-medium flex items-center gap-2.5 transition-colors border ${
              googleToken
                ? 'bg-[#34D399]/12 border-[#34D399]/30 text-[#A7F3D0] hover:bg-[#34D399]/18'
                : 'bg-white/[0.05] border-white/[0.1] text-[#CBD5E1] hover:bg-white/[0.1]'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4 shrink-0 text-[#34D399]" />
            <span className="truncate">
              {selectedSheet
                ? selectedSheet.name
                : googleToken
                  ? 'FinWise Ai Sheet'
                  : 'Google Sheets Sync'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="w-full min-h-[40px] px-3.5 rounded-xl text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/[0.05] flex items-center gap-2 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Reset demo data</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 lg:pl-64 flex flex-col min-h-screen">
        {/* Compact Sticky Top Header */}
        <header className="sticky top-0 z-20 h-14 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 border-b border-white/[0.08] bg-[#071426]/85 backdrop-blur-md">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setActivePage('dashboard')}
              className="lg:hidden shrink-0"
              aria-label="Go to Dashboard"
            >
              <Logo compact />
            </button>
            <span className="text-sm sm:text-base font-semibold text-[#F8FAFC] truncate">
              {PAGE_TITLES[activePage]}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSheetsModalOpen(true)}
              className="min-h-[40px] px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-xs font-medium text-[#CBD5E1] flex items-center gap-1.5 transition-colors whitespace-nowrap"
              aria-label="Open Google Sheets sync"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#34D399]" />
              <span className="hidden sm:inline">
                {googleToken ? 'Sheet Synced' : 'Sheets'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => openAddTransaction('expense')}
              className="hidden sm:inline-flex min-h-[40px] px-4 rounded-xl bg-[#38BDF8] hover:bg-[#5ccbfa] text-[#071426] text-xs font-semibold items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add Transaction
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-28 lg:pb-10 min-w-0">
          {children}
        </main>

        {/* Footer with Required Educational Disclaimer */}
        <footer className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 lg:pb-8 border-t border-white/[0.08]">
          <p className="text-xs leading-relaxed text-[#94A3B8] max-w-4xl">
            FinWise AI is an educational platform for financial literacy and budgeting
            support. It is not a registered investment adviser and does not provide
            personalized investment recommendations. All market data and financial
            simulations should be interpreted according to their displayed data labels
            and assumptions.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#64748B]">
            <span>FinWise AI · Your Pocket Money. Your Future. Your Power.</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={handleReset}
              className="text-[#94A3B8] hover:text-[#38BDF8] transition-colors underline underline-offset-2"
            >
              Reset demo data
            </button>
          </div>
        </footer>
      </div>

      {/* Mobile Fixed Bottom Navigation (5 Items: Home, Planner, +, Learn, More) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 glass-card-strong border-t border-white/[0.12] border-b-0 border-l-0 border-r-0 rounded-none pb-safe"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-5 items-center h-16 px-1">
          <button
            type="button"
            onClick={() => setActivePage('dashboard')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
              activePage === 'dashboard' ? 'text-[#38BDF8]' : 'text-[#94A3B8]'
            }`}
          >
            <Home className="w-5 h-5" />
            <span>Home</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePage('planner')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
              activePage === 'planner' ? 'text-[#38BDF8]' : 'text-[#94A3B8]'
            }`}
          >
            <Sparkles className="w-5 h-5" />
            <span>Planner</span>
          </button>

          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => openAddTransaction('expense')}
              className="w-12 h-12 rounded-2xl bg-[#38BDF8] text-[#071426] flex items-center justify-center shadow-lg shadow-[#38BDF8]/30 active:scale-95 transition-transform"
              aria-label="Add transaction"
            >
              <Plus className="w-6 h-6 stroke-[2.5]" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setActivePage('learn')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
              activePage === 'learn' ? 'text-[#38BDF8]' : 'text-[#94A3B8]'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span>Learn</span>
          </button>

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
              isMorePageActive || moreOpen ? 'text-[#38BDF8]' : 'text-[#94A3B8]'
            }`}
          >
            <MoreHorizontal className="w-5 h-5" />
            <span>More</span>
          </button>
        </div>
      </nav>

      {/* Mobile "More" Bottom Sheet Drawer */}
      <AnimatePresence>
        {moreOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex items-end" role="dialog" aria-modal="true" aria-label="More pages">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMoreOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full glass-card-strong rounded-t-3xl p-5 pb-8 max-h-[82vh] overflow-y-auto"
            >
              <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-4" />
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-[#F8FAFC]">Explore FinWise AI</h2>
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#94A3B8] hover:text-white"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {MORE_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateFromDrawer(item.id)}
                      className={`min-h-[56px] px-3.5 py-3 rounded-2xl flex items-center gap-3 text-left text-sm font-medium border transition-colors ${
                        active
                          ? 'bg-[#38BDF8]/15 border-[#38BDF8]/35 text-[#F8FAFC]'
                          : 'bg-white/[0.05] border-white/[0.1] text-[#CBD5E1] hover:bg-white/[0.1]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0 text-[#38BDF8]" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 pt-4 border-t border-white/[0.1] space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    setSheetsModalOpen(true);
                  }}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#34D399]/12 border border-[#34D399]/30 text-[#A7F3D0] text-sm font-medium flex items-center justify-center gap-2"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  {selectedSheet ? `Sync: ${selectedSheet.name}` : 'Connect Google Sheets'}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full min-h-[44px] px-4 rounded-xl bg-white/[0.05] border border-white/[0.1] text-[#94A3B8] text-sm font-medium flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset demo data
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
