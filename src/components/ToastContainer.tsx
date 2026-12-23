import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useFinance();

  return (
    <div
      className="fixed top-4 right-4 z-[80] flex flex-col gap-2 max-w-[calc(100vw-2rem)] sm:max-w-sm pointer-events-none"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.type === 'success'
              ? CheckCircle2
              : toast.type === 'error'
                ? AlertCircle
                : Info;
          const accent =
            toast.type === 'success'
              ? 'text-[#34D399]'
              : toast.type === 'error'
                ? 'text-rose-400'
                : 'text-[#38BDF8]';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="pointer-events-auto glass-card-strong rounded-xl px-4 py-3 shadow-2xl flex items-start gap-3 text-sm text-[#F8FAFC]"
              role="status"
            >
              <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${accent}`} />
              <p className="flex-1 leading-snug">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-[#94A3B8] hover:text-white p-1 -m-1 rounded-lg transition-colors min-h-[28px] min-w-[28px] flex items-center justify-center"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
