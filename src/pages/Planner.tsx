import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Info,
  PiggyBank,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFinance } from '../context/FinanceContext';
import {
  computeRecommendedSplit,
  splitAmountsFromPercentages,
} from '../data/sampleData';
import { PlannerProfile, PlannerSplit } from '../types/finance';
import { buildSIPTimeline, calculateSIP, formatINR } from '../utils/format';

const STEPS = [
  { id: 0, label: 'Available Money' },
  { id: 1, label: 'Your Profile' },
  { id: 2, label: 'Smart Split' },
  { id: 3, label: 'Why It Matters' },
  { id: 4, label: 'Future Simulator' },
];

const CATEGORY_CARDS: Array<{
  key: keyof PlannerSplit;
  title: string;
  color: string;
  icon: React.FC<{ className?: string }>;
  why: string;
  example: string;
}> = [
  {
    key: 'savings',
    title: 'Core Savings',
    color: '#34D399',
    icon: PiggyBank,
    why: 'Builds your financial backbone and prepares you for larger milestones after college.',
    example: 'Keep this separate from everyday canteen or UPI spending accounts.',
  },
  {
    key: 'emergency',
    title: 'Emergency Fund',
    color: '#2DD4BF',
    icon: ShieldCheck,
    why: 'Covers sudden surprises like phone repairs, medical costs, or urgent travel without stress.',
    example: 'Even ₹300–₹600/month steadily builds a calming ₹5,000–₹10,000 safety net.',
  },
  {
    key: 'education',
    title: 'Investment Education',
    color: '#38BDF8',
    icon: TrendingUp,
    why: 'Sets money aside for books, courses, or learning index funds and SIP basics safely.',
    example: 'Knowledge compounds before capital — start understanding risk before investing.',
  },
  {
    key: 'goals',
    title: 'Personal Goals',
    color: '#FBBF24',
    icon: Target,
    why: 'Gives your short-term dreams (laptop, headphones, fest trip) a guilt-free bucket.',
    example: 'When saved separately, buying something you planned feels rewarding.',
  },
];

export const Planner: React.FC = () => {
  const { state, metrics, updatePlanner, showToast } = useFinance();

  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<PlannerProfile>(state.planner.profile);
  const [split, setSplit] = useState<PlannerSplit>(state.planner.split);
  const [simYears, setSimYears] = useState(state.planner.simYears);
  const [simReturn, setSimReturn] = useState(state.planner.simReturn);
  const [monthlyOverride, setMonthlyOverride] = useState<number | null>(null);

  const recommendation = useMemo(
    () => computeRecommendedSplit(profile),
    [profile]
  );

  const totalSplit = split.savings + split.emergency + split.education + split.goals;
  const remaining = profile.availableMoney - totalSplit;
  const isBalanced = remaining === 0;

  const monthlySimAmount =
    monthlyOverride !== null
      ? monthlyOverride
      : Math.max(100, split.savings + split.goals);

  const simSummary = useMemo(
    () => calculateSIP(monthlySimAmount, simYears, simReturn),
    [monthlySimAmount, simYears, simReturn]
  );

  const simTimeline = useMemo(
    () => buildSIPTimeline(monthlySimAmount, simYears, simReturn),
    [monthlySimAmount, simYears, simReturn]
  );

  const applyRecommended = () => {
    const next = splitAmountsFromPercentages(
      profile.availableMoney,
      recommendation.percentages
    );
    setSplit(next);
    showToast('success', 'Applied recommended split.');
  };

  const resetBase40202020 = () => {
    const next = splitAmountsFromPercentages(profile.availableMoney, {
      savings: 40,
      emergency: 20,
      education: 20,
      goals: 20,
    });
    setSplit(next);
    showToast('info', 'Reset split to 40% / 20% / 20% / 20%.');
  };

  const handleAmountInput = (key: keyof PlannerSplit, rawValue: string) => {
    const parsed = Math.max(0, Math.round(Number(rawValue) || 0));
    setSplit((prev) => ({ ...prev, [key]: parsed }));
  };

  const handleAvailableChange = (val: number) => {
    const safeVal = Math.max(0, Math.round(val));
    setProfile((prev) => ({ ...prev, availableMoney: safeVal }));
  };

  const savePlan = () => {
    updatePlanner({
      profile,
      split,
      simYears,
      simReturn,
      lastSavedAt: new Date().toISOString(),
    });
    showToast('success', 'Your pocket money plan has been saved!');
  };

  const canGoNextFromStep0 = profile.availableMoney > 0;
  const canGoNextFromStep2 = isBalanced;

  const goNext = () => {
    if (step === 0 && !canGoNextFromStep0) {
      showToast('error', 'Please enter an available amount greater than ₹0.');
      return;
    }
    if (step === 1) {
      // Automatically offer updated split when entering Step 3
      const next = splitAmountsFromPercentages(
        profile.availableMoney,
        recommendation.percentages
      );
      setSplit(next);
    }
    if (step === 2 && !canGoNextFromStep2) {
      showToast(
        'error',
        `Your split must equal ${formatINR(profile.availableMoney)}. Adjust by ${formatINR(Math.abs(remaining))}.`
      );
      return;
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="glass-card p-5 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F8FAFC] text-balance">
              Make Your Money Work Smarter
            </h1>
            <p className="text-sm sm:text-base text-[#CBD5E1]">
              Tell us how much money you have. Let&apos;s create a financial plan.
            </p>
            <p className="text-xs text-[#94A3B8]">
              Educational example only · Not personalized investment advice · Returns are not guaranteed
            </p>
          </div>

          <button
            type="button"
            onClick={savePlan}
            className="self-start lg:self-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#34D399] hover:bg-[#4ade80] text-[#071426] text-sm font-semibold whitespace-nowrap inline-flex items-center gap-2 transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            Save Plan
          </button>
        </div>

        {/* Interactive Step Indicator */}
        <div className="mt-6 grid grid-cols-5 gap-1.5 sm:gap-2">
          {STEPS.map((s) => {
            const active = step === s.id;
            const completed = step > s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className="text-left group min-h-[44px] flex flex-col justify-center gap-1.5"
              >
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    active
                      ? 'bg-[#38BDF8]'
                      : completed
                        ? 'bg-[#34D399]'
                        : 'bg-white/[0.12] group-hover:bg-white/[0.24]'
                  }`}
                />
                <span
                  className={`text-[11px] font-medium truncate ${
                    active ? 'text-[#F8FAFC]' : 'text-[#94A3B8]'
                  }`}
                >
                  <span className="hidden sm:inline">{s.id + 1}. </span>
                  {s.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Wizard Step Content */}
      <AnimatePresence mode="wait">
        <motion.section
          key={step}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
          className="glass-card p-5 sm:p-7"
        >
          {/* Step 1: Available Money */}
          {step === 0 && (
            <div className="max-w-2xl space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-[#F8FAFC]">
                  Step 1: Money available after expenses
                </h2>
                <p className="text-sm text-[#94A3B8] mt-1">
                  Your live balance from transactions is{' '}
                  <strong className="text-[#2DD4BF] tabular-nums">
                    {formatINR(Math.max(0, metrics.availableBalance))}
                  </strong>
                  . Adjust if you want to plan a different amount.
                </p>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="planner-available"
                  className="block text-xs font-medium text-[#94A3B8]"
                >
                  Available Amount (whole rupees)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-semibold text-[#94A3B8]">
                    ₹
                  </span>
                  <input
                    id="planner-available"
                    type="number"
                    min="0"
                    step="100"
                    inputMode="numeric"
                    value={profile.availableMoney || ''}
                    onChange={(e) => handleAvailableChange(Number(e.target.value))}
                    className="w-full min-h-[56px] pl-10 pr-4 glass-input text-2xl font-bold tabular-nums"
                    placeholder="3000"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {[1000, 2000, 3000, 5000, 10000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleAvailableChange(preset)}
                    className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold tabular-nums border transition-colors ${
                      profile.availableMoney === preset
                        ? 'bg-[#38BDF8]/20 border-[#38BDF8]/40 text-[#38BDF8]'
                        : 'bg-white/[0.05] border-white/[0.1] text-[#CBD5E1] hover:bg-white/[0.1]'
                    }`}
                  >
                    {formatINR(preset)}
                  </button>
                ))}
                {metrics.availableBalance > 0 && (
                  <button
                    type="button"
                    onClick={() => handleAvailableChange(metrics.availableBalance)}
                    className="min-h-[42px] px-4 rounded-xl text-xs font-semibold bg-[#34D399]/15 border border-[#34D399]/35 text-[#34D399] hover:bg-[#34D399]/25 transition-colors"
                  >
                    Use My Balance ({formatINR(metrics.availableBalance)})
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Step 2: Profile */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-[#F8FAFC]">
                  Step 2: Quick profile check
                </h2>
                <p className="text-sm text-[#94A3B8] mt-1">
                  Your answers adjust the educational 40 / 20 / 20 / 20 starter split
                  with clear reasoning.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-[#94A3B8]">
                    Who describes you best?
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'student', label: 'Student' },
                      { id: 'working', label: 'Working Pro' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setProfile((p) => ({
                            ...p,
                            role: opt.id as PlannerProfile['role'],
                          }))
                        }
                        className={`min-h-[46px] px-3 rounded-xl text-sm font-medium border transition-colors ${
                          profile.role === opt.id
                            ? 'bg-[#38BDF8]/18 border-[#38BDF8]/40 text-[#F8FAFC]'
                            : 'bg-white/[0.04] border-white/[0.1] text-[#94A3B8] hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="planner-existing"
                    className="block text-xs font-medium text-[#94A3B8]"
                  >
                    Existing savings (₹)
                  </label>
                  <input
                    id="planner-existing"
                    type="number"
                    min="0"
                    step="100"
                    value={profile.existingSavings}
                    onChange={(e) =>
                      setProfile((p) => ({
                        ...p,
                        existingSavings: Math.max(0, Math.round(Number(e.target.value) || 0)),
                      }))
                    }
                    className="w-full min-h-[46px] px-3.5 glass-input text-sm tabular-nums"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-medium text-[#94A3B8]">
                    Emergency fund status
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'none', label: 'None yet' },
                      { id: 'partial', label: 'Building' },
                      { id: 'ready', label: 'Ready' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setProfile((p) => ({
                            ...p,
                            emergencyFundStatus:
                              opt.id as PlannerProfile['emergencyFundStatus'],
                          }))
                        }
                        className={`min-h-[46px] px-2 rounded-xl text-xs sm:text-sm font-medium border transition-colors ${
                          profile.emergencyFundStatus === opt.id
                            ? 'bg-[#2DD4BF]/18 border-[#2DD4BF]/40 text-[#F8FAFC]'
                            : 'bg-white/[0.04] border-white/[0.1] text-[#94A3B8] hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="planner-goal"
                    className="block text-xs font-medium text-[#94A3B8]"
                  >
                    Main goal right now
                  </label>
                  <select
                    id="planner-goal"
                    value={profile.mainGoal}
                    onChange={(e) =>
                      setProfile((p) => ({
                        ...p,
                        mainGoal: e.target.value as PlannerProfile['mainGoal'],
                      }))
                    }
                    className="w-full min-h-[46px] px-3.5 glass-input text-sm"
                  >
                    <option value="laptop" className="bg-[#0B1F38]">New Laptop</option>
                    <option value="emergency" className="bg-[#0B1F38]">Emergency Fund</option>
                    <option value="wealth" className="bg-[#0B1F38]">Long-Term Wealth</option>
                    <option value="education" className="bg-[#0B1F38]">College / Courses</option>
                    <option value="gadget" className="bg-[#0B1F38]">Smartphone / Gear</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-medium text-[#94A3B8]">
                    When do you need the money?
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'short', label: '< 1 yr' },
                      { id: 'medium', label: '1–3 yrs' },
                      { id: 'long', label: '3+ yrs' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setProfile((p) => ({
                            ...p,
                            timeHorizon: opt.id as PlannerProfile['timeHorizon'],
                          }))
                        }
                        className={`min-h-[46px] px-2 rounded-xl text-xs sm:text-sm font-medium border transition-colors ${
                          profile.timeHorizon === opt.id
                            ? 'bg-[#38BDF8]/18 border-[#38BDF8]/40 text-[#F8FAFC]'
                            : 'bg-white/[0.04] border-white/[0.1] text-[#94A3B8] hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-medium text-[#94A3B8]">
                    Investing knowledge
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'beginner', label: 'Beginner' },
                      { id: 'basic', label: 'Basic' },
                      { id: 'intermediate', label: 'Confident' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setProfile((p) => ({
                            ...p,
                            knowledgeLevel: opt.id as PlannerProfile['knowledgeLevel'],
                          }))
                        }
                        className={`min-h-[46px] px-2 rounded-xl text-xs sm:text-sm font-medium border transition-colors ${
                          profile.knowledgeLevel === opt.id
                            ? 'bg-[#34D399]/18 border-[#34D399]/40 text-[#F8FAFC]'
                            : 'bg-white/[0.04] border-white/[0.1] text-[#94A3B8] hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Split Allocation */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-[#F8FAFC]">
                    Step 3: Your Smart Split
                  </h2>
                  <p className="text-sm text-[#94A3B8] mt-1">
                    Whole-rupee amounts must add up to{' '}
                    <strong className="text-[#F8FAFC] tabular-nums">
                      {formatINR(profile.availableMoney)}
                    </strong>
                    .
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={applyRecommended}
                    className="min-h-[40px] px-3.5 rounded-xl bg-[#38BDF8]/15 border border-[#38BDF8]/30 text-xs font-medium text-[#38BDF8] inline-flex items-center gap-1.5 hover:bg-[#38BDF8]/25 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Suggested Split
                  </button>
                  <button
                    type="button"
                    onClick={resetBase40202020}
                    className="min-h-[40px] px-3.5 rounded-xl bg-white/[0.06] border border-white/[0.12] text-xs font-medium text-[#CBD5E1] inline-flex items-center gap-1.5 hover:bg-white/[0.1] transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    40/20/20/20
                  </button>
                </div>
              </div>

              {/* Reasons Box */}
              <div className="rounded-2xl bg-[#38BDF8]/[0.07] border border-[#38BDF8]/20 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-[#38BDF8] inline-flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5" />
                  Why we suggested {recommendation.percentages.savings}% /{' '}
                  {recommendation.percentages.emergency}% /{' '}
                  {recommendation.percentages.education}% /{' '}
                  {recommendation.percentages.goals}%
                </p>
                <ul className="text-xs text-[#CBD5E1] space-y-1 pl-5 list-disc">
                  {recommendation.reasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>

              {/* Live Allocation Bar */}
              <div className="space-y-2">
                <div className="h-4 rounded-full bg-white/[0.08] overflow-hidden flex">
                  {CATEGORY_CARDS.map((cat) => {
                    const pct =
                      profile.availableMoney > 0
                        ? Math.max(0, (split[cat.key] / profile.availableMoney) * 100)
                        : 0;
                    return (
                      <div
                        key={cat.key}
                        style={{ width: `${Math.min(100, pct)}%`, backgroundColor: cat.color }}
                        className="h-full transition-all duration-200"
                        title={`${cat.title}: ${formatINR(split[cat.key])}`}
                      />
                    );
                  })}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[#94A3B8] tabular-nums">
                    Allocated: <strong className="text-[#F8FAFC]">{formatINR(totalSplit)}</strong> /{' '}
                    {formatINR(profile.availableMoney)}
                  </span>
                  <span
                    className={`font-semibold tabular-nums ${
                      isBalanced
                        ? 'text-[#34D399]'
                        : remaining > 0
                          ? 'text-amber-300'
                          : 'text-rose-400'
                    }`}
                  >
                    {isBalanced
                      ? 'Balanced perfectly (₹0 left)'
                      : remaining > 0
                        ? `${formatINR(remaining)} left to allocate`
                        : `${formatINR(Math.abs(remaining))} over budget`}
                  </span>
                </div>
              </div>

              {/* Editable Bucket Controls */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CATEGORY_CARDS.map((cat) => {
                  const Icon = cat.icon;
                  const pct =
                    profile.availableMoney > 0
                      ? Math.round((split[cat.key] / profile.availableMoney) * 100)
                      : 0;
                  return (
                    <div
                      key={cat.key}
                      className="rounded-2xl bg-white/[0.04] border border-white/[0.1] p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="text-sm font-semibold text-[#F8FAFC]">
                            {cat.title}
                          </span>
                        </div>
                        <span
                          className="text-xs font-semibold tabular-nums"
                          style={{ color: cat.color }}
                        >
                          {pct}%
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min={0}
                          max={Math.max(100, profile.availableMoney)}
                          step={50}
                          value={split[cat.key]}
                          onChange={(e) => handleAmountInput(cat.key, e.target.value)}
                          className="flex-1"
                          aria-label={`${cat.title} amount slider`}
                        />
                        <input
                          type="number"
                          min={0}
                          step={1}
                          value={split[cat.key]}
                          onChange={(e) => handleAmountInput(cat.key, e.target.value)}
                          className="w-28 min-h-[42px] px-3 glass-input text-sm font-semibold tabular-nums text-right"
                          aria-label={`${cat.title} rupees`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 4: Why Each Category Matters */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-semibold text-[#F8FAFC]">
                  Step 4: Why each bucket matters
                </h2>
                <p className="text-sm text-[#94A3B8] mt-1">
                  Educational overview based on your current plan of{' '}
                  <strong className="text-[#F8FAFC] tabular-nums">
                    {formatINR(profile.availableMoney)}
                  </strong>
                  .
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CATEGORY_CARDS.map((cat) => {
                  const Icon = cat.icon;
                  const amt = split[cat.key];
                  const pct =
                    profile.availableMoney > 0
                      ? Math.round((amt / profile.availableMoney) * 100)
                      : 0;
                  return (
                    <div
                      key={cat.key}
                      className="rounded-2xl bg-white/[0.04] border border-white/[0.1] p-5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <Icon className="w-5 h-5" />
                          <h3 className="text-base font-semibold text-[#F8FAFC]">
                            {cat.title}
                          </h3>
                        </div>
                        <span
                          className="text-sm font-bold tabular-nums"
                          style={{ color: cat.color }}
                        >
                          {formatINR(amt)} · {pct}%
                        </span>
                      </div>
                      <p className="text-sm text-[#CBD5E1] leading-relaxed">
                        {cat.why}
                      </p>
                      <p className="text-xs text-[#94A3B8] leading-relaxed">
                        Tip: {cat.example}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 5: Future Savings Simulator */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-[#F8FAFC]">
                  Step 5: Future savings simulator
                </h2>
                <p className="text-sm text-[#94A3B8] mt-1">
                  Illustrative educational projection. Actual returns fluctuate and are not guaranteed.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-5">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <label htmlFor="sim-monthly" className="text-[#CBD5E1] font-medium">
                        Monthly Amount
                      </label>
                      <span className="text-[#38BDF8] font-semibold tabular-nums">
                        {formatINR(monthlySimAmount)}
                      </span>
                    </div>
                    <input
                      id="sim-monthly"
                      type="range"
                      min={100}
                      max={20000}
                      step={100}
                      value={Math.min(20000, monthlySimAmount)}
                      onChange={(e) => setMonthlyOverride(Number(e.target.value))}
                      className="w-full"
                    />
                    <input
                      type="number"
                      min={100}
                      step={100}
                      value={monthlySimAmount}
                      onChange={(e) =>
                        setMonthlyOverride(Math.max(0, Math.round(Number(e.target.value) || 0)))
                      }
                      className="w-full min-h-[42px] px-3 glass-input text-sm tabular-nums"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <label htmlFor="sim-years" className="text-[#CBD5E1] font-medium">
                        Time Period
                      </label>
                      <span className="text-[#2DD4BF] font-semibold tabular-nums">
                        {simYears} years
                      </span>
                    </div>
                    <input
                      id="sim-years"
                      type="range"
                      min={1}
                      max={25}
                      step={1}
                      value={simYears}
                      onChange={(e) => setSimYears(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <label htmlFor="sim-return" className="text-[#CBD5E1] font-medium">
                        Assumed Annual Return
                      </label>
                      <span className="text-[#34D399] font-semibold tabular-nums">
                        {simReturn}% p.a.
                      </span>
                    </div>
                    <input
                      id="sim-return"
                      type="range"
                      min={0}
                      max={18}
                      step={0.5}
                      value={simReturn}
                      onChange={(e) => setSimReturn(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3 pt-1">
                    <div className="rounded-xl bg-white/[0.04] border border-white/[0.08] p-3.5 flex items-center justify-between">
                      <span className="text-xs text-[#94A3B8]">Contributions</span>
                      <span className="text-sm font-semibold text-[#F8FAFC] tabular-nums">
                        {formatINR(simSummary.invested)}
                      </span>
                    </div>
                    <div className="rounded-xl bg-white/[0.04] border border-white/[0.08] p-3.5 flex items-center justify-between">
                      <span className="text-xs text-[#94A3B8]">Hypothetical Growth</span>
                      <span className="text-sm font-semibold text-[#34D399] tabular-nums">
                        {formatINR(simSummary.returns)}
                      </span>
                    </div>
                    <div className="rounded-xl bg-[#38BDF8]/12 border border-[#38BDF8]/30 p-3.5 flex items-center justify-between">
                      <span className="text-xs font-medium text-[#CBD5E1]">Final Value</span>
                      <span className="text-base font-bold text-[#38BDF8] tabular-nums">
                        {formatINR(simSummary.finalValue)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 flex flex-col">
                  <div className="h-[290px] w-full min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={simTimeline}
                        margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="simValGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#34D399" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#34D399" stopOpacity={0.02} />
                          </linearGradient>
                          <linearGradient id="simInvGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                        <XAxis
                          dataKey="label"
                          tick={{ fill: '#94A3B8', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: '#94A3B8', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={(v) =>
                            v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : `₹${Math.round(v / 1000)}k`
                          }
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0B1F38',
                            border: '1px solid rgba(255,255,255,0.14)',
                            borderRadius: '12px',
                            color: '#F8FAFC',
                            fontSize: '12px',
                          }}
                          formatter={(val: unknown, name: unknown) => [
                            formatINR(Number(val)),
                            name === 'value' ? 'Projected Value' : 'Invested',
                          ]}
                        />
                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke="#34D399"
                          strokeWidth={2.5}
                          fill="url(#simValGrad)"
                        />
                        <Area
                          type="monotone"
                          dataKey="invested"
                          stroke="#38BDF8"
                          strokeWidth={2}
                          fill="url(#simInvGrad)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="text-[11px] text-[#94A3B8] mt-3">
                    Educational simulation using monthly compounding. Market-linked returns are not guaranteed and can be lower or negative.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Wizard Navigation Footer */}
          <div className="mt-8 pt-5 border-t border-white/[0.1] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-sm font-medium text-[#CBD5E1] inline-flex items-center gap-1.5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={goNext}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#5ccbfa] text-[#071426] text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                Next Step
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={savePlan}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#34D399] hover:bg-[#4ade80] text-[#071426] text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                Save &amp; Finish
              </button>
            )}
          </div>
        </motion.section>
      </AnimatePresence>
    </div>
  );
};

export default Planner;
