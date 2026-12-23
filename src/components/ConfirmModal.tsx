import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';

export const ConfirmModal: React.FC = () => {
  const { confirmOptions, closeConfirm } = useFinance();
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    if (!confirmOptions) return;
    setBusy(true);
    try {
      await confirmOptions.onConfirm();
      closeConfirm();
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {confirmOptions && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !busy && closeConfirm()}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.16 }}
            className="relative w-full max-w-md glass-card-strong rounded-2xl p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={closeConfirm}
              disabled={busy}
              className="absolute top-4 right-4 text-[#94A3B8] hover:text-white min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl hover:bg-white/5 transition-colors"
              aria-label="Close confirmation dialog"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-start gap-3.5 pr-8">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  confirmOptions.tone === 'danger'
                    ? 'bg-rose-500/15 text-rose-400'
                    : 'bg-[#38BDF8]/15 text-[#38BDF8]'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2
                  id="confirm-modal-title"
                  className="text-base font-semibold text-[#F8FAFC]"
                >
                  {confirmOptions.title}
                </h2>
                <p className="mt-1.5 text-sm text-[#94A3B8] leading-relaxed">
                  {confirmOptions.description}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse sm:flex-row justify-end gap-2.5">
              <button
                type="button"
                onClick={closeConfirm}
                disabled={busy}
                className="min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-medium text-[#CBD5E1] bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] transition-colors whitespace-nowrap"
              >
                {confirmOptions.cancelLabel || 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={busy}
                className={`min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap disabled:opacity-60 ${
                  confirmOptions.tone === 'danger'
                    ? 'bg-rose-500 hover:bg-rose-400 text-white'
                    : 'bg-[#38BDF8] hover:bg-[#5ccbfa] text-[#071426]'
                }`}
              >
                {busy ? 'Processing…' : confirmOptions.confirmLabel || 'Confirm'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
