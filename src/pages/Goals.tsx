import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Pencil,
  Plus,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { Goal } from '../types/finance';
import {
  daysUntil,
  formatDisplayDate,
  formatINR,
  offsetMonthsISO,
} from '../utils/format';

export const Goals: React.FC = () => {
  const {
    state,
    metrics,
    addGoal,
    updateGoal,
    deleteGoal,
    contributeToGoal,
    requestConfirm,
  } = useFinance();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [saved, setSaved] = useState('0');
  const [targetDate, setTargetDate] = useState(offsetMonthsISO(6));
  const [formError, setFormError] = useState('');

  const [fundGoal, setFundGoal] = useState<Goal | null>(null);
  const [fundAmount, setFundAmount] = useState('');
  const [fundError, setFundError] = useState('');

  const openCreate = () => {
    setEditingGoal(null);
    setName('');
    setTarget('');
    setSaved('0');
    setTargetDate(offsetMonthsISO(6));
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (g: Goal) => {
    setEditingGoal(g);
    setName(g.name);
    setTarget(String(g.target));
    setSaved(String(g.saved));
    setTargetDate(g.targetDate);
    setFormError('');
    setModalOpen(true);
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const targetNum = Math.round(Number(target));
    const savedNum = Math.round(Number(saved) || 0);
    if (!cleanName) {
      setFormError('Please enter a goal name.');
      return;
    }
    if (!Number.isFinite(targetNum) || targetNum <= 0) {
      setFormError('Target amount must be greater than ₹0.');
      return;
    }
    if (savedNum < 0) {
      setFormError('Saved amount cannot be negative.');
      return;
    }
    if (!targetDate) {
      setFormError('Please choose a target date.');
      return;
    }

    if (editingGoal) {
      updateGoal({
        id: editingGoal.id,
        name: cleanName,
        target: targetNum,
        saved: savedNum,
        targetDate,
      });
    } else {
      addGoal({
        name: cleanName,
        target: targetNum,
        saved: savedNum,
        targetDate,
      });
    }
    setModalOpen(false);
  };

  const handleFundSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fundGoal) return;
    const amt = Math.round(Number(fundAmount));
    if (!Number.isFinite(amt) || amt <= 0) {
      setFundError('Enter an amount greater than ₹0.');
      return;
    }
    contributeToGoal(fundGoal.id, amt);
    setFundGoal(null);
    setFundAmount('');
  };

  const handleDelete = (g: Goal) => {
    requestConfirm({
      title: `Delete "${g.name}"?`,
      description: `This removes the goal and its tracked savings of ${formatINR(g.saved)} from your total savings summary.`,
      confirmLabel: 'Delete Goal',
      tone: 'danger',
      onConfirm: () => deleteGoal(g.id),
    });
  };

  const totalTarget = state.goals.reduce((sum, g) => sum + g.target, 0);
  const completedCount = state.goals.filter((g) => g.saved >= g.target).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#F8FAFC]">
            Savings Goals
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8]">
            Money saved in goals is tracked separately and is not counted as an expense
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="min-h-[44px] px-4 rounded-xl bg-[#38BDF8] hover:bg-[#5ccbfa] text-[#071426] text-sm font-semibold inline-flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Goal
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-5">
          <p className="text-xs text-[#94A3B8]">Total Saved Across Goals</p>
          <p className="text-2xl font-bold text-[#34D399] tabular-nums mt-1">
            {formatINR(metrics.totalSavings)}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-xs text-[#94A3B8]">Combined Target</p>
          <p className="text-2xl font-bold text-[#F8FAFC] tabular-nums mt-1">
            {formatINR(totalTarget)}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-xs text-[#94A3B8]">Completed Goals</p>
          <p className="text-2xl font-bold text-[#2DD4BF] tabular-nums mt-1">
            {completedCount} / {state.goals.length}
          </p>
        </div>
      </div>

      {/* Goals Grid */}
      {state.goals.length === 0 ? (
        <div className="glass-card p-10 text-center space-y-3">
          <Target className="w-8 h-8 text-[#38BDF8] mx-auto" />
          <h2 className="text-base font-semibold text-[#F8FAFC]">No goals yet</h2>
          <p className="text-xs text-[#94A3B8]">
            Create a goal like a new laptop, emergency fund, or college fees.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="min-h-[44px] px-5 rounded-xl bg-[#38BDF8] text-[#071426] text-sm font-semibold"
          >
            Create First Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.goals.map((g) => {
            const pct =
              g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
            const remaining = Math.max(0, g.target - g.saved);
            const done = g.saved >= g.target;
            const daysLeft = daysUntil(g.targetDate);

            return (
              <motion.div
                key={g.id}
                layout
                className="glass-card p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-[#F8FAFC] truncate">
                      {g.name}
                    </h2>
                    <p className="text-xs text-[#94A3B8] mt-0.5">
                      Target {formatDisplayDate(g.targetDate)} ·{' '}
                      {daysLeft > 0 ? `${daysLeft} days left` : 'Due now'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(g)}
                      className="min-w-[38px] min-h-[38px] rounded-lg text-[#94A3B8] hover:text-[#38BDF8] hover:bg-[#38BDF8]/10 flex items-center justify-center transition-colors"
                      aria-label={`Edit ${g.name}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(g)}
                      className="min-w-[38px] min-h-[38px] rounded-lg text-[#94A3B8] hover:text-rose-400 hover:bg-rose-500/10 flex items-center justify-center transition-colors"
                      aria-label={`Delete ${g.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-lg font-bold text-[#F8FAFC] tabular-nums">
                      {formatINR(g.saved)}{' '}
                      <span className="text-xs font-normal text-[#94A3B8]">
                        of {formatINR(g.target)}
                      </span>
                    </span>
                    <span
                      className={`text-sm font-semibold tabular-nums ${
                        done ? 'text-[#34D399]' : 'text-[#38BDF8]'
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>

                  <div className="h-3 rounded-full bg-white/[0.08] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className={`h-full rounded-full ${
                        done
                          ? 'bg-[#34D399]'
                          : 'bg-gradient-to-r from-[#38BDF8] to-[#2DD4BF]'
                      }`}
                    />
                  </div>
                </div>

                {done ? (
                  <div className="rounded-xl bg-[#34D399]/12 border border-[#34D399]/30 px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium text-[#A7F3D0]">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-[#34D399]" />
                    <span>Goal completed! Amazing discipline keeping up your savings.</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <span className="text-xs text-[#94A3B8] tabular-nums">
                      {formatINR(remaining)} left to go
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setFundGoal(g);
                        setFundAmount('200');
                        setFundError('');
                      }}
                      className="min-h-[40px] px-4 rounded-xl bg-[#34D399]/15 hover:bg-[#34D399]/25 border border-[#34D399]/35 text-xs font-semibold text-[#34D399] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Money
                    </button>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Goal Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-[75] flex items-end sm:items-center justify-center sm:p-4" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              className="relative w-full sm:max-w-md glass-card-strong rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-[#F8FAFC]">
                  {editingGoal ? 'Edit Goal' : 'Create Goal'}
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#94A3B8] hover:text-white"
                  aria-label="Close goal modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSaveGoal} className="space-y-4">
                <div>
                  <label htmlFor="goal-name" className="block text-xs text-[#94A3B8] mb-1.5">
                    Goal Name
                  </label>
                  <input
                    id="goal-name"
                    type="text"
                    maxLength={50}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Coding Laptop"
                    className="w-full min-h-[44px] px-3.5 glass-input text-sm"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="goal-target" className="block text-xs text-[#94A3B8] mb-1.5">
                      Target (₹)
                    </label>
                    <input
                      id="goal-target"
                      type="number"
                      min={1}
                      step={1}
                      value={target}
                      onChange={(e) => setTarget(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 glass-input text-sm tabular-nums"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="goal-saved" className="block text-xs text-[#94A3B8] mb-1.5">
                      Already Saved (₹)
                    </label>
                    <input
                      id="goal-saved"
                      type="number"
                      min={0}
                      step={1}
                      value={saved}
                      onChange={(e) => setSaved(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 glass-input text-sm tabular-nums"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="goal-date" className="block text-xs text-[#94A3B8] mb-1.5">
                    Target Date
                  </label>
                  <input
                    id="goal-date"
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 glass-input text-sm"
                    required
                  />
                </div>
                {formError && (
                  <p className="text-xs text-rose-400 bg-rose-500/10 rounded-xl px-3 py-2">
                    {formError}
                  </p>
                )}
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="min-h-[44px] px-4 rounded-xl bg-white/[0.06] text-sm text-[#CBD5E1]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-[44px] px-5 rounded-xl bg-[#38BDF8] text-[#071426] text-sm font-semibold"
                  >
                    {editingGoal ? 'Save Changes' : 'Create Goal'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Money Modal */}
      <AnimatePresence>
        {fundGoal && (
          <div className="fixed inset-0 z-[75] flex items-end sm:items-center justify-center sm:p-4" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFundGoal(null)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              className="relative w-full sm:max-w-sm glass-card-strong rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold text-[#F8FAFC] truncate pr-2">
                  Add to {fundGoal.name}
                </h2>
                <button
                  type="button"
                  onClick={() => setFundGoal(null)}
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#94A3B8] hover:text-white"
                  aria-label="Close add money dialog"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-[#94A3B8] mb-4 tabular-nums">
                Currently {formatINR(fundGoal.saved)} saved of {formatINR(fundGoal.target)}.
              </p>
              <form onSubmit={handleFundSubmit} className="space-y-4">
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={fundAmount}
                  onChange={(e) => setFundAmount(e.target.value)}
                  className="w-full min-h-[48px] px-4 glass-input text-lg font-semibold tabular-nums"
                  placeholder="Enter amount (₹)"
                  required
                  autoFocus
                />
                <div className="flex flex-wrap gap-2">
                  {[100, 200, 500, 1000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setFundAmount(String(preset))}
                      className="min-h-[38px] px-3 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-xs font-medium text-[#CBD5E1] tabular-nums"
                    >
                      +{formatINR(preset)}
                    </button>
                  ))}
                </div>
                {fundError && <p className="text-xs text-rose-400">{fundError}</p>}
                <button
                  type="submit"
                  className="w-full min-h-[44px] rounded-xl bg-[#34D399] hover:bg-[#4ade80] text-[#071426] text-sm font-semibold"
                >
                  Confirm Deposit
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Goals;
