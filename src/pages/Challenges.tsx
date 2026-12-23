import React, { useMemo } from 'react';
import { Award, CheckCircle2, Flame, Trophy } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { LESSONS } from '../data/learnData';
import { formatINR, getTodayISO, offsetDaysISO } from '../utils/format';

export const Challenges: React.FC = () => {
  const { state, metrics, toggleChallengeDate, setActivePage } = useFinance();

  const stockLessonIds = useMemo(
    () => LESSONS.filter((l) => l.isStockConcept).map((l) => l.id),
    []
  );

  const completedStockCount = useMemo(
    () => state.completedLessons.filter((id) => stockLessonIds.includes(id)).length,
    [state.completedLessons, stockLessonIds]
  );

  const todayISO = getTodayISO();
  const last7Days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => offsetDaysISO(i - 6)),
    []
  );

  const challenges = useMemo(
    () => [
      {
        id: 'first-1000',
        title: 'Save your first ₹1,000',
        description: 'Build total tracked savings across your goals to ₹1,000.',
        current: Math.min(1000, metrics.totalSavings),
        target: 1000,
        unitLabel: `${formatINR(Math.min(1000, metrics.totalSavings))} / ₹1,000`,
        badge: 'First Milestone',
        message:
          metrics.totalSavings >= 1000
            ? 'Unlocked! Crossing ₹1,000 proves your saving habit works.'
            : 'Keep adding small goal amounts — every ₹100 counts!',
        actionLabel: 'Go to Goals',
        onAction: () => setActivePage('goals'),
      },
      {
        id: 'savings-7day',
        title: '7-day savings challenge',
        description: 'Set aside even ₹20–₹50 per day for 7 days.',
        current: Math.min(7, state.challenges.savings7Day.length),
        target: 7,
        unitLabel: `${Math.min(7, state.challenges.savings7Day.length)} / 7 days`,
        badge: 'Steady Saver',
        message:
          state.challenges.savings7Day.length >= 7
            ? '7 days done! Small daily habits beat occasional big saves.'
            : 'Tap today’s check-in below after setting money aside.',
        interactiveCheckIn: 'savings7Day' as const,
      },
      {
        id: 'awareness-30day',
        title: '30-day spending awareness',
        description: 'Pause and review where your money went each day for 30 days.',
        current: Math.min(30, state.challenges.awareness30Day.length),
        target: 30,
        unitLabel: `${Math.min(30, state.challenges.awareness30Day.length)} / 30 days`,
        badge: 'Mindful Spender',
        message:
          state.challenges.awareness30Day.length >= 30
            ? 'Incredible awareness! You have built a lifelong money skill.'
            : 'Review your spends before sleep and check in daily.',
        interactiveCheckIn: 'awareness30Day' as const,
      },
      {
        id: 'track-expenses-7',
        title: 'Track expenses for 7 days',
        description: 'Record expense transactions across 7 separate dates.',
        current: Math.min(7, metrics.distinctExpenseDates),
        target: 7,
        unitLabel: `${Math.min(7, metrics.distinctExpenseDates)} / 7 dates logged`,
        badge: 'Ledger Pro',
        message:
          metrics.distinctExpenseDates >= 7
            ? 'Awesome! A full week of expenses gives you crystal-clear insight.'
            : 'Log one daily expense in Transactions to advance automatically.',
        actionLabel: 'Open Transactions',
        onAction: () => setActivePage('transactions'),
      },
      {
        id: 'finish-5-lessons',
        title: 'Finish 5 lessons',
        description: 'Complete any 5 bite-sized topics in the Learn section.',
        current: Math.min(5, state.completedLessons.length),
        target: 5,
        unitLabel: `${Math.min(5, state.completedLessons.length)} / 5 lessons`,
        badge: 'Curious Learner',
        message:
          state.completedLessons.length >= 5
            ? 'Unlocked! You now understand core student finance principles.'
            : 'Pick a 3-minute lesson and pass its quick quiz to progress.',
        actionLabel: 'Go to Learn',
        onAction: () => setActivePage('learn'),
      },
      {
        id: 'stock-concepts-5',
        title: 'Learn 5 stock market concepts',
        description:
          'Complete Stock Market, Shares, Index Funds, Nifty 50, and Sensex lessons.',
        current: Math.min(5, completedStockCount),
        target: 5,
        unitLabel: `${Math.min(5, completedStockCount)} / 5 concepts`,
        badge: 'Market Explorer',
        message:
          completedStockCount >= 5
            ? 'Unlocked! You know the building blocks of India’s stock market.'
            : 'Open the Stock Market tab inside Learn to complete all 5.',
        actionLabel: 'Explore Lessons',
        onAction: () => setActivePage('learn'),
      },
    ],
    [
      metrics.totalSavings,
      metrics.distinctExpenseDates,
      state.challenges.savings7Day,
      state.challenges.awareness30Day,
      state.completedLessons.length,
      completedStockCount,
      setActivePage,
    ]
  );

  const earnedBadges = challenges.filter((c) => c.current >= c.target).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#F8FAFC]">
            Money Challenges
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8]">
            Turn healthy student saving and learning habits into streaks and badges
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="glass-card px-4 py-2.5 flex items-center gap-2 text-xs">
            <Flame className="w-4 h-4 text-amber-400" />
            <span className="text-[#94A3B8]">Streak</span>
            <span className="font-bold text-[#F8FAFC] tabular-nums">
              {state.streakDays} days
            </span>
          </div>
          <div className="glass-card px-4 py-2.5 flex items-center gap-2 text-xs">
            <Trophy className="w-4 h-4 text-[#34D399]" />
            <span className="text-[#94A3B8]">Badges</span>
            <span className="font-bold text-[#F8FAFC] tabular-nums">
              {earnedBadges} / {challenges.length}
            </span>
          </div>
        </div>
      </div>

      {/* Challenge Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {challenges.map((ch) => {
          const pct = Math.min(100, Math.round((ch.current / ch.target) * 100));
          const done = ch.current >= ch.target;

          return (
            <div key={ch.id} className="glass-card p-5 space-y-4 flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-[#F8FAFC]">
                    {ch.title}
                  </h2>
                  <p className="text-xs text-[#94A3B8]">{ch.description}</p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-medium shrink-0 ${
                    done ? 'text-[#34D399]' : 'text-[#94A3B8]'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <Award className="w-4 h-4" />
                  )}
                  {ch.badge}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs tabular-nums">
                  <span className="text-[#CBD5E1]">{ch.unitLabel}</span>
                  <span className={done ? 'text-[#34D399] font-semibold' : 'text-[#38BDF8] font-semibold'}>
                    {pct}%
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-white/[0.08] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      done ? 'bg-[#34D399]' : 'bg-gradient-to-r from-[#38BDF8] to-[#2DD4BF]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {ch.interactiveCheckIn === 'savings7Day' && (
                <div className="grid grid-cols-7 gap-1.5">
                  {last7Days.map((iso) => {
                    const checked = state.challenges.savings7Day.includes(iso);
                    const dayNum = iso.slice(8, 10);
                    return (
                      <button
                        key={iso}
                        type="button"
                        onClick={() => toggleChallengeDate('savings7Day', iso)}
                        className={`min-h-[40px] rounded-lg text-[11px] font-semibold tabular-nums border transition-colors ${
                          checked
                            ? 'bg-[#34D399]/20 border-[#34D399]/40 text-[#34D399]'
                            : 'bg-white/[0.04] border-white/[0.08] text-[#94A3B8] hover:text-white'
                        }`}
                        title={iso}
                      >
                        {dayNum}
                      </button>
                    );
                  })}
                </div>
              )}

              {ch.interactiveCheckIn === 'awareness30Day' && (
                <button
                  type="button"
                  onClick={() => toggleChallengeDate('awareness30Day', todayISO)}
                  className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold border transition-colors self-start ${
                    state.challenges.awareness30Day.includes(todayISO)
                      ? 'bg-[#34D399]/20 border-[#34D399]/40 text-[#34D399]'
                      : 'bg-[#38BDF8]/15 border-[#38BDF8]/35 text-[#38BDF8] hover:bg-[#38BDF8]/25'
                  }`}
                >
                  {state.challenges.awareness30Day.includes(todayISO)
                    ? 'Reviewed today ✓'
                    : 'Check in for today'}
                </button>
              )}

              <p className="text-xs text-[#CBD5E1] mt-auto pt-1">{ch.message}</p>

              {ch.actionLabel && ch.onAction && (
                <button
                  type="button"
                  onClick={ch.onAction}
                  className="self-start text-xs font-semibold text-[#38BDF8] hover:underline"
                >
                  {ch.actionLabel} →
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Challenges;
