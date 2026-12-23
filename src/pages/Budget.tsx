import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Plus } from 'lucide-react';
import {
  Bar,
  BarChart,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFinance } from '../context/FinanceContext';
import { EXPENSE_CATEGORIES } from '../data/sampleData';
import { ExpenseCategory } from '../types/finance';
import { formatINR } from '../utils/format';

export const Budget: React.FC = () => {
  const { state, metrics, updateBudgetLimit, openAddTransaction } = useFinance();
  const [editingCategory, setEditingCategory] = useState<ExpenseCategory | null>(null);
  const [draftLimit, setDraftLimit] = useState('');

  const rows = useMemo(
    () =>
      EXPENSE_CATEGORIES.map((cat) => {
        const limit = state.budgets[cat] ?? 0;
        const spent = metrics.spentByCategory[cat] ?? 0;
        const remaining = limit - spent;
        const pct = limit > 0 ? Math.round((spent / limit) * 100) : spent > 0 ? 100 : 0;
        const over = spent > limit;
        return { category: cat, limit, spent, remaining, pct, over };
      }),
    [state.budgets, metrics.spentByCategory]
  );

  const totalRemaining = metrics.totalBudgetLimit - metrics.totalBudgetSpent;
  const overCount = rows.filter((r) => r.over).length;

  const startEdit = (cat: ExpenseCategory, currentLimit: number) => {
    setEditingCategory(cat);
    setDraftLimit(String(currentLimit));
  };

  const commitEdit = (cat: ExpenseCategory) => {
    const val = Math.max(0, Math.round(Number(draftLimit) || 0));
    updateBudgetLimit(cat, val);
    setEditingCategory(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#F8FAFC]">
            Monthly Budget
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8]">
            Spent values are calculated automatically from this month&apos;s expense transactions
          </p>
        </div>

        <button
          type="button"
          onClick={() => openAddTransaction('expense')}
          className="min-h-[44px] px-4 rounded-xl bg-[#38BDF8] hover:bg-[#5ccbfa] text-[#071426] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Expense
        </button>
      </div>

      {/* Overview KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-5">
          <p className="text-xs text-[#94A3B8]">Total Monthly Limit</p>
          <p className="text-2xl font-bold text-[#F8FAFC] tabular-nums mt-1">
            {formatINR(metrics.totalBudgetLimit)}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-xs text-[#94A3B8]">Total Spent (This Month)</p>
          <p className="text-2xl font-bold text-[#38BDF8] tabular-nums mt-1">
            {formatINR(metrics.totalBudgetSpent)}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-xs text-[#94A3B8]">Remaining Budget</p>
          <p
            className={`text-2xl font-bold tabular-nums mt-1 ${
              totalRemaining < 0 ? 'text-rose-400' : 'text-[#34D399]'
            }`}
          >
            {totalRemaining < 0
              ? `-${formatINR(Math.abs(totalRemaining))}`
              : formatINR(totalRemaining)}
          </p>
        </div>
      </div>

      {/* Overspending Alert Banner */}
      {overCount > 0 && (
        <div className="rounded-2xl bg-rose-500/12 border border-rose-500/30 p-4 flex items-start gap-3 text-sm text-rose-200">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">
              Overspending alert in {overCount} categor{overCount === 1 ? 'y' : 'ies'}
            </p>
            <p className="text-xs text-rose-200/80 mt-0.5">
              Review your limits or cut back in those categories for the rest of the month.
            </p>
          </div>
        </div>
      )}

      {/* Breakdown Chart */}
      <div className="glass-card p-5">
        <h2 className="text-base font-semibold text-[#F8FAFC] mb-1">
          Limit vs Spent by Category
        </h2>
        <p className="text-xs text-[#94A3B8] mb-4">
          Compare your planned monthly caps against live transactions
        </p>
        <div className="h-[260px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
              <XAxis
                dataKey="category"
                tick={{ fill: '#94A3B8', fontSize: 11 }}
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
                formatter={(val: unknown, name: unknown) => [
                  formatINR(Number(val)),
                  name === 'limit' ? 'Budget Limit' : 'Spent',
                ]}
              />
              <Legend
                wrapperStyle={{ fontSize: '12px', color: '#CBD5E1' }}
                formatter={(value) => (value === 'limit' ? 'Budget Limit' : 'Spent')}
              />
              <Bar dataKey="limit" fill="rgba(148,163,184,0.38)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="spent" fill="#38BDF8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rows.map((row) => {
          const isEditing = editingCategory === row.category;
          const barWidth = Math.min(100, row.pct);
          return (
            <div key={row.category} className="glass-card p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-[#F8FAFC]">
                    {row.category}
                  </h3>
                  <p className="text-xs text-[#94A3B8] mt-0.5 tabular-nums">
                    Spent {formatINR(row.spent)} of {formatINR(row.limit)} ({row.pct}%)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openAddTransaction('expense', row.category)}
                  className="min-h-[38px] px-3 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-xs font-medium text-[#CBD5E1] inline-flex items-center gap-1 shrink-0 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>

              <div className="h-2.5 rounded-full bg-white/[0.08] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    row.over
                      ? 'bg-rose-400'
                      : row.pct >= 80
                        ? 'bg-amber-400'
                        : 'bg-[#2DD4BF]'
                  }`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                {row.over ? (
                  <span className="text-rose-400 font-medium inline-flex items-center gap-1 tabular-nums">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Over by {formatINR(Math.abs(row.remaining))}
                  </span>
                ) : (
                  <span className="text-[#34D399] font-medium inline-flex items-center gap-1 tabular-nums">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {formatINR(row.remaining)} remaining
                  </span>
                )}

                {isEditing ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={draftLimit}
                      onChange={(e) => setDraftLimit(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitEdit(row.category);
                        if (e.key === 'Escape') setEditingCategory(null);
                      }}
                      className="w-24 min-h-[36px] px-2.5 glass-input text-xs tabular-nums"
                      aria-label={`New budget limit for ${row.category}`}
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => commitEdit(row.category)}
                      className="min-h-[36px] px-3 rounded-lg bg-[#38BDF8] text-[#071426] font-semibold"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => startEdit(row.category, row.limit)}
                    className="min-h-[36px] px-2.5 rounded-lg text-[#38BDF8] hover:bg-[#38BDF8]/10 font-medium transition-colors"
                  >
                    Edit limit
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Budget;
