import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../data/sampleData';
import { TransactionCategory, TransactionType } from '../types/finance';
import { getTodayISO } from '../utils/format';

export const TransactionModal: React.FC = () => {
  const {
    transactionModalOpen,
    editingTransaction,
    closeTransactionModal,
    addTransaction,
    updateTransaction,
    presetTxnType,
    presetTxnCategory,
  } = useFinance();

  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<TransactionCategory>('Food');
  const [date, setDate] = useState(getTodayISO());
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!transactionModalOpen) return;
    setError('');
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(String(editingTransaction.amount));
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setDescription(editingTransaction.description);
    } else {
      setType(presetTxnType);
      setAmount('');
      setCategory(
        presetTxnType === 'income'
          ? 'Pocket Money'
          : presetTxnCategory || 'Food'
      );
      setDate(getTodayISO());
      setDescription('');
    }
  }, [transactionModalOpen, editingTransaction, presetTxnType, presetTxnCategory]);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const nextList = nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!nextList.includes(category as never)) {
      setCategory(nextList[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!amount || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid amount greater than ₹0.');
      return;
    }
    if (numericAmount > 10000000) {
      setError('Please enter a realistic student amount under ₹1,00,00,000.');
      return;
    }
    if (!date) {
      setError('Please select a date.');
      return;
    }
    const cleanDesc = description.trim();
    if (!cleanDesc) {
      setError('Please enter a short description.');
      return;
    }

    const payload = {
      type,
      amount: Math.round(numericAmount),
      category,
      date,
      description: cleanDesc,
    };

    if (editingTransaction) {
      updateTransaction({ ...payload, id: editingTransaction.id });
    } else {
      addTransaction(payload);
    }
    closeTransactionModal();
  };

  return (
    <AnimatePresence>
      {transactionModalOpen && (
        <div
          className="fixed inset-0 z-[75] flex items-end sm:items-center justify-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="txn-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeTransactionModal}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.2 }}
            className="relative w-full sm:max-w-lg glass-card-strong rounded-t-3xl sm:rounded-2xl p-6 max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-4 sm:hidden" />

            <div className="flex items-center justify-between mb-5">
              <h2 id="txn-modal-title" className="text-lg font-semibold text-[#F8FAFC]">
                {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
              </h2>
              <button
                type="button"
                onClick={closeTransactionModal}
                className="text-[#94A3B8] hover:text-white min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl hover:bg-white/5 transition-colors"
                aria-label="Close transaction modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Segmented Type Toggle */}
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/[0.06] border border-white/[0.1]">
                {(['expense', 'income'] as const).map((t) => {
                  const active = type === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleTypeChange(t)}
                      className={`min-h-[44px] rounded-lg text-sm font-medium transition-colors capitalize ${
                        active
                          ? t === 'income'
                            ? 'bg-[#34D399]/20 text-[#34D399]'
                            : 'bg-[#38BDF8]/20 text-[#38BDF8]'
                          : 'text-[#94A3B8] hover:text-white'
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="txn-amount" className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    Amount (₹)
                  </label>
                  <input
                    id="txn-amount"
                    type="number"
                    min="1"
                    step="1"
                    inputMode="numeric"
                    placeholder="e.g. 250"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 glass-input text-sm tabular-nums"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="txn-date" className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    Date
                  </label>
                  <input
                    id="txn-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 glass-input text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="txn-category" className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Category
                </label>
                <select
                  id="txn-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TransactionCategory)}
                  className="w-full min-h-[44px] px-3.5 glass-input text-sm"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat} className="bg-[#0B1F38] text-[#F8FAFC]">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="txn-desc" className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Description
                </label>
                <input
                  id="txn-desc"
                  type="text"
                  maxLength={80}
                  placeholder={type === 'income' ? 'e.g. Monthly pocket money' : 'e.g. Canteen lunch & coffee'}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 glass-input text-sm"
                  required
                />
              </div>

              {error && (
                <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3.5 py-2.5">
                  {error}
                </p>
              )}

              <div className="pt-2 flex flex-col-reverse sm:flex-row justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeTransactionModal}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-medium text-[#CBD5E1] bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#38BDF8] hover:bg-[#5ccbfa] text-[#071426] transition-colors"
                >
                  {editingTransaction ? 'Save Changes' : `Add ${type === 'income' ? 'Income' : 'Expense'}`}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
