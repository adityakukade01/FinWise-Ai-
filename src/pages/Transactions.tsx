import React, { useMemo, useState } from 'react';
import {
  Download,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../data/sampleData';
import { Transaction } from '../types/finance';
import { downloadCSV, formatDisplayDate, formatINR } from '../utils/format';

export const Transactions: React.FC = () => {
  const {
    state,
    openAddTransaction,
    openEditTransaction,
    deleteTransaction,
    requestConfirm,
    showToast,
  } = useFinance();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc'>(
    'date_desc'
  );

  const allCategories = useMemo(
    () => Array.from(new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])),
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.transactions
      .filter((t) => {
        if (typeFilter !== 'all' && t.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
        if (fromDate && t.date < fromDate) return false;
        if (toDate && t.date > toDate) return false;
        if (q) {
          const hay = `${t.description} ${t.category} ${t.date}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'date_asc':
            return a.date.localeCompare(b.date);
          case 'amount_desc':
            return b.amount - a.amount;
          case 'amount_asc':
            return a.amount - b.amount;
          case 'date_desc':
          default:
            return b.date.localeCompare(a.date);
        }
      });
  }, [state.transactions, search, typeFilter, categoryFilter, fromDate, toDate, sortBy]);

  const summary = useMemo(() => {
    let income = 0;
    let expenses = 0;
    for (const t of filtered) {
      if (t.type === 'income') income += t.amount;
      else expenses += t.amount;
    }
    return { income, expenses, net: income - expenses };
  }, [filtered]);

  const clearFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setFromDate('');
    setToDate('');
    setSortBy('date_desc');
  };

  const hasFilters = Boolean(
    search || typeFilter !== 'all' || categoryFilter !== 'all' || fromDate || toDate
  );

  const handleDelete = (txn: Transaction) => {
    requestConfirm({
      title: 'Delete transaction?',
      description: `Remove "${txn.description}" (${formatINR(txn.amount)}) from ${formatDisplayDate(txn.date)}? This cannot be undone.`,
      confirmLabel: 'Delete',
      tone: 'danger',
      onConfirm: () => deleteTransaction(txn.id),
    });
  };

  const handleExportCSV = () => {
    const rows: string[][] = [
      ['ID', 'Type', 'Amount (INR)', 'Category', 'Date', 'Description'],
      ...filtered.map((t) => [
        t.id,
        t.type,
        String(t.amount),
        t.category,
        t.date,
        t.description,
      ]),
    ];
    downloadCSV('finwise-transactions.csv', rows);
    showToast('success', `Exported ${filtered.length} transaction(s) to CSV.`);
  };

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#F8FAFC]">
            Transactions
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8]">
            Search, filter, edit, or export your pocket money ledger
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filtered.length === 0}
            className="min-h-[44px] px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-xs sm:text-sm font-medium text-[#CBD5E1] inline-flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => openAddTransaction('expense')}
            className="min-h-[44px] px-4 rounded-xl bg-[#38BDF8] hover:bg-[#5ccbfa] text-[#071426] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Transaction
          </button>
        </div>
      </div>

      {/* Filtered Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="glass-card px-4 py-3.5 flex items-center justify-between">
          <span className="text-xs text-[#94A3B8]">Filtered Income</span>
          <span className="text-sm font-bold text-[#34D399] tabular-nums">
            {formatINR(summary.income)}
          </span>
        </div>
        <div className="glass-card px-4 py-3.5 flex items-center justify-between">
          <span className="text-xs text-[#94A3B8]">Filtered Expenses</span>
          <span className="text-sm font-bold text-rose-400 tabular-nums">
            {formatINR(summary.expenses)}
          </span>
        </div>
        <div className="glass-card px-4 py-3.5 flex items-center justify-between">
          <span className="text-xs text-[#94A3B8]">Net Flow</span>
          <span className="text-sm font-bold text-[#2DD4BF] tabular-nums">
            {formatINR(summary.net)}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-5">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search description or category..."
              className="w-full min-h-[44px] pl-10 pr-3 glass-input text-sm"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full min-h-[44px] px-3 glass-input text-sm"
              aria-label="Filter by category"
            >
              <option value="all" className="bg-[#0B1F38]">All Categories</option>
              {allCategories.map((cat) => (
                <option key={cat} value={cat} className="bg-[#0B1F38]">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full min-h-[44px] px-3 glass-input text-sm"
              aria-label="Sort transactions"
            >
              <option value="date_desc" className="bg-[#0B1F38]">Newest First</option>
              <option value="date_asc" className="bg-[#0B1F38]">Oldest First</option>
              <option value="amount_desc" className="bg-[#0B1F38]">Highest Amount</option>
              <option value="amount_asc" className="bg-[#0B1F38]">Lowest Amount</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.05] border border-white/[0.08]">
            {(['all', 'income', 'expense'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-medium capitalize transition-colors ${
                  typeFilter === t
                    ? 'bg-[#38BDF8]/20 text-[#38BDF8]'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="min-h-[38px] px-2.5 glass-input text-xs"
              aria-label="From date"
            />
            <span className="text-xs text-[#94A3B8]">to</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="min-h-[38px] px-2.5 glass-input text-xs"
              aria-label="To date"
            />
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="min-h-[38px] px-3 rounded-lg text-xs font-medium text-[#38BDF8] hover:bg-[#38BDF8]/10 inline-flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Ledger List */}
      <div className="glass-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-[#F8FAFC]">
              No matching transactions found
            </p>
            <p className="text-xs text-[#94A3B8]">
              {hasFilters
                ? 'Try clearing your filters or search text.'
                : 'Add your first pocket money entry or expense to get started.'}
            </p>
            {hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="min-h-[42px] px-4 rounded-xl bg-white/[0.08] text-xs font-medium text-[#F8FAFC]"
              >
                Reset Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openAddTransaction('income')}
                className="min-h-[42px] px-4 rounded-xl bg-[#38BDF8] text-[#071426] text-xs font-semibold"
              >
                Add First Transaction
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-white/[0.07]">
            {filtered.map((txn) => (
              <div
                key={txn.id}
                className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-white/[0.03] transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[#F8FAFC] truncate">
                    {txn.description}
                  </p>
                  <p className="text-xs text-[#94A3B8] mt-0.5">
                    {txn.category} · {formatDisplayDate(txn.date)} ·{' '}
                    <span className="capitalize">{txn.type}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  <span
                    className={`text-sm font-semibold tabular-nums ${
                      txn.type === 'income' ? 'text-[#34D399]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {txn.type === 'income' ? '+' : '-'}
                    {formatINR(txn.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEditTransaction(txn)}
                    className="min-w-[40px] min-h-[40px] rounded-xl text-[#94A3B8] hover:text-[#38BDF8] hover:bg-[#38BDF8]/10 flex items-center justify-center transition-colors"
                    aria-label={`Edit ${txn.description}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(txn)}
                    className="min-w-[40px] min-h-[40px] rounded-xl text-[#94A3B8] hover:text-rose-400 hover:bg-rose-500/10 flex items-center justify-center transition-colors"
                    aria-label={`Delete ${txn.description}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Transactions;
