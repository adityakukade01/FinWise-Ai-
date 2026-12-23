import React, { useMemo } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  FileSpreadsheet,
  PiggyBank,
  Plus,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFinance } from '../context/FinanceContext';
import {
  CATEGORY_COLORS,
  EXPENSE_CATEGORIES,
  getDailyQuoteAndTip,
} from '../data/sampleData';
import { LESSONS } from '../data/learnData';
import { DEMO_INDICES } from '../data/marketData';
import { formatDisplayDate, formatINR } from '../utils/format';
import { AnimatedNumber } from '../components/AnimatedNumber';

export const Dashboard: React.FC = () => {
  const {
    state,
    metrics,
    setActivePage,
    openAddTransaction,
    setSheetsModalOpen,
    googleToken,
    selectedSheet,
  } = useFinance();

  const { quote, tip } = useMemo(() => getDailyQuoteAndTip(), []);

  const incomeVsExpenseData = useMemo(
    () => [
      { name: 'Pocket Money', amount: metrics.totalIncome, fill: '#34D399' },
      { name: 'Expenses', amount: metrics.totalExpenses, fill: '#38BDF8' },
      { name: 'Available', amount: Math.max(0, metrics.availableBalance), fill: '#2DD4BF' },
    ],
    [metrics.totalIncome, metrics.totalExpenses, metrics.availableBalance]
  );

  const spendingDonutData = useMemo(
    () =>
      EXPENSE_CATEGORIES.map((cat) => ({
        name: cat,
        value: metrics.spentByCategory[cat],
        color: CATEGORY_COLORS[cat] || '#94A3B8',
      })).filter((d) => d.value > 0),
    [metrics.spentByCategory]
  );

  const recentTransactions = useMemo(
    () =>
      [...state.transactions]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 5),
    [state.transactions]
  );

  const totalGoalTarget = useMemo(
    () => state.goals.reduce((s, g) => s + g.target, 0),
    [state.goals]
  );
  const overallGoalPct =
    totalGoalTarget > 0
      ? Math.min(100, Math.round((metrics.totalSavings / totalGoalTarget) * 100))
      : 0;
  const budgetPct =
    metrics.totalBudgetLimit > 0
      ? Math.min(100, Math.round((metrics.totalBudgetSpent / metrics.totalBudgetLimit) * 100))
      : 0;
  const learnPct =
    LESSONS.length > 0
      ? Math.round((state.completedLessons.length / LESSONS.length) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Hero Greeting Banner */}
      <section className="glass-card p-5 sm:p-7 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-24 -top-24 w-72 h-72 rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, #38BDF8 0%, transparent 70%)',
          }}
        />
        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F8FAFC] text-balance">
              Hey, Student! 👋
            </h1>
            <p className="text-sm sm:text-base text-[#CBD5E1]">
              Small steps today. A stronger financial future tomorrow.
            </p>
            <p className="text-xs text-[#94A3B8] pt-1">
              Sample student ledger active · Local auto-save on
              {selectedSheet ? ` · Linked to ${selectedSheet.name}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setActivePage('planner')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#5ccbfa] text-[#071426] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              Plan My Money
            </button>
            <button
              type="button"
              onClick={() => setSheetsModalOpen(true)}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.12] text-[#F8FAFC] text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#34D399]" />
              {googleToken ? 'Sync Sheet' : 'Connect Sheet'}
            </button>
          </div>
        </div>
      </section>

      {/* Four Primary KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="glass-card p-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
            <span>Pocket Money</span>
            <Wallet className="w-4 h-4 text-[#34D399]" />
          </div>
          <div className="text-2xl sm:text-[26px] font-bold text-[#F8FAFC]">
            <AnimatedNumber value={metrics.totalIncome} />
          </div>
          <p className="text-xs text-[#94A3B8]">
            Total income recorded
          </p>
        </div>

        <div className="glass-card p-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
            <span>Expenses</span>
            <TrendingDown className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl sm:text-[26px] font-bold text-[#F8FAFC]">
            <AnimatedNumber value={metrics.totalExpenses} />
          </div>
          <p className="text-xs text-[#94A3B8]">
            {metrics.totalIncome > 0
              ? `${Math.round((metrics.totalExpenses / metrics.totalIncome) * 100)}% of total income`
              : 'No income recorded yet'}
          </p>
        </div>

        <div className="glass-card p-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
            <span>Available Balance</span>
            <TrendingUp className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <div
            className={`text-2xl sm:text-[26px] font-bold ${
              metrics.availableBalance < 0 ? 'text-rose-400' : 'text-[#2DD4BF]'
            }`}
          >
            <AnimatedNumber value={metrics.availableBalance} />
          </div>
          <p className="text-xs text-[#94A3B8]">Income minus expenses</p>
        </div>

        <div className="glass-card p-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
            <span>Total Savings</span>
            <PiggyBank className="w-4 h-4 text-[#2DD4BF]" />
          </div>
          <div className="text-2xl sm:text-[26px] font-bold text-[#F8FAFC]">
            <AnimatedNumber value={metrics.totalSavings} />
          </div>
          <p className="text-xs text-[#94A3B8]">
            In {state.goals.length} goal(s) · Not an expense
          </p>
        </div>
      </section>

      {/* Daily Quote & Money Tip */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-card p-5 flex flex-col justify-between gap-2">
          <p className="text-xs font-medium text-[#38BDF8]">Daily Quote</p>
          <p className="text-sm sm:text-[15px] text-[#F8FAFC] leading-relaxed">
            &ldquo;{quote.quote}&rdquo;
          </p>
          <p className="text-xs text-[#94A3B8]">— {quote.author}</p>
        </div>
        <div className="glass-card p-5 flex flex-col justify-between gap-2">
          <p className="text-xs font-medium text-[#34D399]">Daily Money Tip</p>
          <p className="text-sm sm:text-[15px] text-[#F8FAFC] leading-relaxed">
            {tip}
          </p>
          <button
            type="button"
            onClick={() => setActivePage('coach')}
            className="self-start text-xs font-medium text-[#38BDF8] hover:text-[#7dd3fc] inline-flex items-center gap-1 mt-1"
          >
            Ask Demo Coach
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="glass-card p-5 lg:col-span-7 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#F8FAFC]">
                Income vs Expenses
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Calculated live from your transaction ledger
              </p>
            </div>
            <button
              type="button"
              onClick={() => openAddTransaction('expense')}
              className="min-h-[38px] px-3 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-xs font-medium text-[#CBD5E1] inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>
          <div className="h-[240px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={incomeVsExpenseData}
                margin={{ top: 8, right: 12, left: -8, bottom: 0 }}
              >
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#94A3B8', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  contentStyle={{
                    backgroundColor: '#0B1F38',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown) => [formatINR(Number(value)), 'Amount']}
                />
                <Bar dataKey="amount" radius={[10, 10, 4, 4]} maxBarSize={68}>
                  {incomeVsExpenseData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-5 lg:col-span-5 flex flex-col">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-[#F8FAFC]">
              Spending Breakdown
            </h2>
            <p className="text-xs text-[#94A3B8]">Current month by category</p>
          </div>

          {spendingDonutData.length > 0 ? (
            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4 flex-1">
              <div className="w-[180px] h-[180px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={spendingDonutData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {spendingDonutData.map((slice) => (
                        <Cell key={slice.name} fill={slice.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0B1F38',
                        border: '1px solid rgba(255,255,255,0.14)',
                        borderRadius: '12px',
                        color: '#F8FAFC',
                        fontSize: '12px',
                      }}
                      formatter={(val: unknown) => [formatINR(Number(val)), 'Spent']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="w-full space-y-2 text-xs flex-1 min-w-0">
                {spendingDonutData.map((item) => (
                  <li key={item.name} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 min-w-0 text-[#CBD5E1]">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="font-medium text-[#F8FAFC] tabular-nums shrink-0">
                      {formatINR(item.value)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 text-xs text-[#94A3B8]">
              <p>No expenses logged for this month yet.</p>
              <button
                type="button"
                onClick={() => openAddTransaction('expense')}
                className="mt-3 text-[#38BDF8] font-medium hover:underline"
              >
                Add first expense
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Budget & Savings Progress + Recent Transactions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 space-y-4">
          <div className="glass-card p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#F8FAFC]">
                Budget &amp; Goal Progress
              </h2>
              <button
                type="button"
                onClick={() => setActivePage('budget')}
                className="text-xs font-medium text-[#38BDF8] hover:underline"
              >
                Details
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#CBD5E1]">Monthly Budget Used</span>
                <span className="text-[#F8FAFC] tabular-nums font-medium">
                  {formatINR(metrics.totalBudgetSpent)} / {formatINR(metrics.totalBudgetLimit)}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-white/[0.08] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    metrics.totalBudgetSpent > metrics.totalBudgetLimit
                      ? 'bg-rose-400'
                      : 'bg-[#38BDF8]'
                  }`}
                  style={{ width: `${budgetPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#CBD5E1]">All Goals Saved</span>
                <span className="text-[#F8FAFC] tabular-nums font-medium">
                  {formatINR(metrics.totalSavings)} / {formatINR(totalGoalTarget)} ({overallGoalPct}%)
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-white/[0.08] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#34D399] transition-all duration-300"
                  style={{ width: `${overallGoalPct}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActivePage('goals')}
              className="w-full min-h-[40px] rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-[#CBD5E1] transition-colors"
            >
              Manage Savings Goals
            </button>
          </div>

          <div className="glass-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#2DD4BF]" />
                <h2 className="text-base font-semibold text-[#F8FAFC]">
                  Learning Progress
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#2DD4BF] tabular-nums">
                {learnPct}%
              </span>
            </div>
            <p className="text-xs text-[#94A3B8]">
              {state.completedLessons.length} of {LESSONS.length} lessons completed ·{' '}
              {state.streakDays}-day streak
            </p>
            <div className="h-2 rounded-full bg-white/[0.08] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2DD4BF] transition-all duration-300"
                style={{ width: `${learnPct}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => setActivePage('learn')}
              className="text-xs font-medium text-[#38BDF8] hover:underline inline-flex items-center gap-1"
            >
              Continue learning
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="glass-card p-5 lg:col-span-7 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-base font-semibold text-[#F8FAFC]">
              Recent Transactions
            </h2>
            <button
              type="button"
              onClick={() => setActivePage('transactions')}
              className="text-xs font-medium text-[#38BDF8] hover:underline"
            >
              View all
            </button>
          </div>

          {recentTransactions.length > 0 ? (
            <div className="divide-y divide-white/[0.07] flex-1">
              {recentTransactions.map((txn) => (
                <div
                  key={txn.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F8FAFC] truncate">
                      {txn.description}
                    </p>
                    <p className="text-xs text-[#94A3B8] mt-0.5">
                      {txn.category} · {formatDisplayDate(txn.date)}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-semibold tabular-nums shrink-0 ${
                      txn.type === 'income' ? 'text-[#34D399]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {txn.type === 'income' ? '+' : '-'}
                    {formatINR(txn.amount)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#94A3B8] py-8 text-center">
              No transactions yet. Tap Add Transaction to start tracking.
            </p>
          )}
        </div>
      </section>

      {/* Market Pulse Preview */}
      <section className="glass-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#F8FAFC]">
              Market Pulse Preview
            </h2>
            <p className="text-xs text-amber-300/90 mt-0.5">
              DEMO DATA - live market data is not connected
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('market')}
            className="text-xs font-medium text-[#38BDF8] hover:underline inline-flex items-center gap-1"
          >
            Open Market Pulse
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {DEMO_INDICES.map((idx) => {
            const positive = idx.change >= 0;
            return (
              <button
                key={idx.id}
                type="button"
                onClick={() => setActivePage('market')}
                className="text-left rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] p-3.5 transition-colors"
              >
                <p className="text-xs font-medium text-[#94A3B8]">{idx.symbol}</p>
                <p className="text-base font-semibold text-[#F8FAFC] tabular-nums mt-1">
                  {idx.value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </p>
                <p
                  className={`text-xs tabular-nums font-medium mt-0.5 ${
                    positive ? 'text-[#34D399]' : 'text-rose-400'
                  }`}
                >
                  {positive ? '+' : ''}
                  {idx.changePercent.toFixed(2)}%
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
