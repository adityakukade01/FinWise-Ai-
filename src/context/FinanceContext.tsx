import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  BudgetLimits,
  ConfirmOptions,
  ExpenseCategory,
  FinanceState,
  Goal,
  PageId,
  PlannerState,
  SheetMetadata,
  ToastMessage,
  Transaction,
} from '../types/finance';
import {
  createInitialState,
  EXPENSE_CATEGORIES,
} from '../data/sampleData';
import { createId, getCurrentMonthPrefix, getTodayISO, safeStorage } from '../utils/format';
import { clearAccessToken, googleLogout, googleSignIn, initAuth } from '../lib/firebaseAuth';

const STORAGE_KEY = 'finwise_ai_state_v1';

const loadInitialState = (): FinanceState => {
  const base = createInitialState();
  const raw = safeStorage.getItem(STORAGE_KEY);
  if (!raw) return base;
  try {
    const parsed = JSON.parse(raw) as Partial<FinanceState>;
    return {
      ...base,
      ...parsed,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : base.transactions,
      goals: Array.isArray(parsed.goals) ? parsed.goals : base.goals,
      budgets: parsed.budgets ? { ...base.budgets, ...parsed.budgets } : base.budgets,
      completedLessons: Array.isArray(parsed.completedLessons)
        ? parsed.completedLessons
        : base.completedLessons,
      quizScores: parsed.quizScores ?? base.quizScores,
      planner: parsed.planner
        ? {
            ...base.planner,
            ...parsed.planner,
            profile: { ...base.planner.profile, ...(parsed.planner.profile ?? {}) },
            split: { ...base.planner.split, ...(parsed.planner.split ?? {}) },
          }
        : base.planner,
      challenges: parsed.challenges
        ? { ...base.challenges, ...parsed.challenges }
        : base.challenges,
    };
  } catch {
    return base;
  }
};

export interface DerivedFinanceMetrics {
  totalIncome: number;
  totalExpenses: number;
  availableBalance: number;
  totalSavings: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  spentByCategory: Record<ExpenseCategory, number>;
  totalBudgetLimit: number;
  totalBudgetSpent: number;
  distinctExpenseDates: number;
}

interface FinanceContextValue {
  state: FinanceState;
  metrics: DerivedFinanceMetrics;
  activePage: PageId;
  setActivePage: (page: PageId) => void;

  // Modals
  transactionModalOpen: boolean;
  editingTransaction: Transaction | null;
  openAddTransaction: (presetType?: 'income' | 'expense', presetCategory?: ExpenseCategory) => void;
  openEditTransaction: (txn: Transaction) => void;
  closeTransactionModal: () => void;
  presetTxnType: 'income' | 'expense';
  presetTxnCategory: ExpenseCategory | null;

  sheetsModalOpen: boolean;
  setSheetsModalOpen: (open: boolean) => void;

  // CRUD actions
  addTransaction: (txn: Omit<Transaction, 'id'>) => void;
  updateTransaction: (txn: Transaction) => void;
  deleteTransaction: (id: string) => void;

  updateBudgetLimit: (category: ExpenseCategory, limit: number) => void;

  addGoal: (goal: Omit<Goal, 'id'>) => void;
  updateGoal: (goal: Goal) => void;
  deleteGoal: (id: string) => void;
  contributeToGoal: (id: string, amount: number) => void;

  toggleLessonComplete: (lessonId: string) => void;
  recordQuizResult: (lessonId: string, passed: boolean) => void;

  updatePlanner: (next: PlannerState) => void;

  toggleChallengeDate: (challenge: 'savings7Day' | 'awareness30Day', isoDate?: string) => void;
  applySheetImport: (data: {
    transactions?: Transaction[];
    goals?: Goal[];
    budgets?: BudgetLimits;
    completedLessons?: string[];
  }) => void;
  markSheetSynced: (isoTimestamp: string) => void;

  resetDemoData: () => void;

  // Toasts & Confirmations
  toasts: ToastMessage[];
  showToast: (type: ToastMessage['type'], message: string) => void;
  dismissToast: (id: string) => void;

  confirmOptions: ConfirmOptions | null;
  requestConfirm: (options: ConfirmOptions) => void;
  closeConfirm: () => void;

  // Google Sheets / Firebase Auth state (token kept in memory only!)
  googleUser: User | null;
  googleToken: string | null;
  authBusy: boolean;
  selectedSheet: SheetMetadata | null;
  setSelectedSheet: (sheet: SheetMetadata | null) => void;
  signInWithGoogle: () => Promise<boolean>;
  signOutGoogle: () => Promise<void>;
  handleUnauthorizedToken: () => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<FinanceState>(loadInitialState);
  const [activePage, setActivePageState] = useState<PageId>('dashboard');

  const [transactionModalOpen, setTransactionModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [presetTxnType, setPresetTxnType] = useState<'income' | 'expense'>('expense');
  const [presetTxnCategory, setPresetTxnCategory] = useState<ExpenseCategory | null>(null);

  const [sheetsModalOpen, setSheetsModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmOptions, setConfirmOptions] = useState<ConfirmOptions | null>(null);

  // Google Auth & Sheets state (access token ONLY in memory)
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [selectedSheet, setSelectedSheet] = useState<SheetMetadata | null>(null);

  // Persist app sample data in localStorage (safe no-op if unavailable)
  useEffect(() => {
    safeStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Listen to Firebase Auth state (clears cached token on sign-out)
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleToken(token);
      },
      () => {
        setGoogleUser(null);
        setGoogleToken(null);
      }
    );
    return unsubscribe;
  }, []);

  const showToast = useCallback((type: ToastMessage['type'], message: string) => {
    const id = createId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const requestConfirm = useCallback((options: ConfirmOptions) => {
    setConfirmOptions(options);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmOptions(null);
  }, []);

  const setActivePage = useCallback((page: PageId) => {
    setActivePageState(page);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Derived metrics — always calculated dynamically from live state
  const metrics = useMemo<DerivedFinanceMetrics>(() => {
    const monthPrefix = getCurrentMonthPrefix();
    let totalIncome = 0;
    let totalExpenses = 0;
    let monthlyIncome = 0;
    let monthlyExpenses = 0;

    const spentByCategory: Record<ExpenseCategory, number> = {
      Food: 0,
      Travel: 0,
      Education: 0,
      Shopping: 0,
      Entertainment: 0,
      Bills: 0,
      Other: 0,
    };

    const expenseDates = new Set<string>();

    for (const txn of state.transactions) {
      const amt = Math.max(0, Number(txn.amount) || 0);
      const isCurrentMonth = txn.date.startsWith(monthPrefix);

      if (txn.type === 'income') {
        totalIncome += amt;
        if (isCurrentMonth) monthlyIncome += amt;
      } else {
        totalExpenses += amt;
        expenseDates.add(txn.date);
        if (isCurrentMonth) {
          monthlyExpenses += amt;
          const cat = EXPENSE_CATEGORIES.includes(txn.category as ExpenseCategory)
            ? (txn.category as ExpenseCategory)
            : 'Other';
          spentByCategory[cat] += amt;
        }
      }
    }

    const availableBalance = totalIncome - totalExpenses;
    const totalSavings = state.goals.reduce((sum, g) => sum + Math.max(0, Number(g.saved) || 0), 0);
    const totalBudgetLimit = EXPENSE_CATEGORIES.reduce(
      (sum, cat) => sum + Math.max(0, Number(state.budgets[cat]) || 0),
      0
    );
    const totalBudgetSpent = EXPENSE_CATEGORIES.reduce(
      (sum, cat) => sum + spentByCategory[cat],
      0
    );

    return {
      totalIncome,
      totalExpenses,
      availableBalance,
      totalSavings,
      monthlyIncome,
      monthlyExpenses,
      spentByCategory,
      totalBudgetLimit,
      totalBudgetSpent,
      distinctExpenseDates: expenseDates.size,
    };
  }, [state.transactions, state.goals, state.budgets]);

  // Modal triggers
  const openAddTransaction = useCallback(
    (presetType: 'income' | 'expense' = 'expense', presetCategory?: ExpenseCategory) => {
      setEditingTransaction(null);
      setPresetTxnType(presetType);
      setPresetTxnCategory(presetCategory ?? null);
      setTransactionModalOpen(true);
    },
    []
  );

  const openEditTransaction = useCallback((txn: Transaction) => {
    setEditingTransaction(txn);
    setPresetTxnType(txn.type);
    setPresetTxnCategory(null);
    setTransactionModalOpen(true);
  }, []);

  const closeTransactionModal = useCallback(() => {
    setTransactionModalOpen(false);
    setEditingTransaction(null);
    setPresetTxnCategory(null);
  }, []);

  // Transaction CRUD
  const addTransaction = useCallback(
    (txn: Omit<Transaction, 'id'>) => {
      const next: Transaction = { ...txn, id: createId('txn') };
      setState((prev) => ({
        ...prev,
        transactions: [next, ...prev.transactions],
      }));
      showToast('success', `${txn.type === 'income' ? 'Income' : 'Expense'} added.`);
    },
    [showToast]
  );

  const updateTransaction = useCallback(
    (txn: Transaction) => {
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.map((item) => (item.id === txn.id ? txn : item)),
      }));
      showToast('success', 'Transaction updated.');
    },
    [showToast]
  );

  const deleteTransaction = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.filter((item) => item.id !== id),
      }));
      showToast('info', 'Transaction deleted.');
    },
    [showToast]
  );

  // Budget
  const updateBudgetLimit = useCallback(
    (category: ExpenseCategory, limit: number) => {
      const safeLimit = Math.max(0, Math.round(limit));
      setState((prev) => ({
        ...prev,
        budgets: {
          ...prev.budgets,
          [category]: safeLimit,
        },
      }));
      showToast('success', `${category} budget limit updated.`);
    },
    [showToast]
  );

  // Goals
  const addGoal = useCallback(
    (goal: Omit<Goal, 'id'>) => {
      const next: Goal = { ...goal, id: createId('goal') };
      setState((prev) => ({
        ...prev,
        goals: [...prev.goals, next],
      }));
      showToast('success', `Goal "${goal.name}" created.`);
    },
    [showToast]
  );

  const updateGoal = useCallback(
    (goal: Goal) => {
      setState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) => (g.id === goal.id ? goal : g)),
      }));
      showToast('success', `Goal "${goal.name}" updated.`);
    },
    [showToast]
  );

  const deleteGoal = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        goals: prev.goals.filter((g) => g.id !== id),
      }));
      showToast('info', 'Goal removed.');
    },
    [showToast]
  );

  const contributeToGoal = useCallback(
    (id: string, amount: number) => {
      const safeAmt = Math.round(amount);
      if (safeAmt <= 0) return;
      let completedName: string | null = null;
      setState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) => {
          if (g.id !== id) return g;
          const nextSaved = g.saved + safeAmt;
          if (g.saved < g.target && nextSaved >= g.target) {
            completedName = g.name;
          }
          return { ...g, saved: nextSaved };
        }),
      }));
      if (completedName) {
        showToast('success', `Goal achieved! You completed "${completedName}".`);
      } else {
        showToast('success', `Added ₹${safeAmt.toLocaleString('en-IN')} to your goal.`);
      }
    },
    [showToast]
  );

  // Lessons
  const toggleLessonComplete = useCallback(
    (lessonId: string) => {
      setState((prev) => {
        const exists = prev.completedLessons.includes(lessonId);
        return {
          ...prev,
          completedLessons: exists
            ? prev.completedLessons.filter((id) => id !== lessonId)
            : [...prev.completedLessons, lessonId],
        };
      });
    },
    []
  );

  const recordQuizResult = useCallback(
    (lessonId: string, passed: boolean) => {
      setState((prev) => ({
        ...prev,
        quizScores: { ...prev.quizScores, [lessonId]: passed },
        completedLessons:
          passed && !prev.completedLessons.includes(lessonId)
            ? [...prev.completedLessons, lessonId]
            : prev.completedLessons,
      }));
      if (passed) {
        showToast('success', 'Quiz passed! Lesson marked complete.');
      }
    },
    [showToast]
  );

  // Planner
  const updatePlanner = useCallback((next: PlannerState) => {
    setState((prev) => ({ ...prev, planner: next }));
  }, []);

  // Challenges
  const toggleChallengeDate = useCallback(
    (challenge: 'savings7Day' | 'awareness30Day', isoDate = getTodayISO()) => {
      setState((prev) => {
        const list = prev.challenges[challenge];
        const exists = list.includes(isoDate);
        const updated = exists ? list.filter((d) => d !== isoDate) : [...list, isoDate];
        return {
          ...prev,
          challenges: {
            ...prev.challenges,
            [challenge]: updated,
          },
          streakDays: exists ? Math.max(0, prev.streakDays - 1) : prev.streakDays + 1,
        };
      });
    },
    []
  );

  // Google Sheets sync helpers
  const applySheetImport = useCallback(
    (data: {
      transactions?: Transaction[];
      goals?: Goal[];
      budgets?: BudgetLimits;
      completedLessons?: string[];
    }) => {
      setState((prev) => ({
        ...prev,
        transactions: data.transactions ?? prev.transactions,
        goals: data.goals ?? prev.goals,
        budgets: data.budgets ?? prev.budgets,
        completedLessons: data.completedLessons ?? prev.completedLessons,
        lastSheetSyncAt: new Date().toISOString(),
      }));
    },
    []
  );

  const markSheetSynced = useCallback((isoTimestamp: string) => {
    setState((prev) => ({ ...prev, lastSheetSyncAt: isoTimestamp }));
  }, []);

  // Reset Demo Data
  const resetDemoData = useCallback(() => {
    safeStorage.removeItem(STORAGE_KEY);
    setState(createInitialState());
    showToast('info', 'Demo data has been reset to defaults.');
  }, [showToast]);

  // Google Auth handlers
  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setAuthBusy(true);
    try {
      const { user, accessToken } = await googleSignIn();
      setGoogleUser(user);
      setGoogleToken(accessToken);
      showToast('success', `Connected as ${user.displayName || user.email || 'Google user'}.`);
      return true;
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Sign-in was cancelled or blocked. Please allow pop-ups and try again.';
      showToast('error', msg);
      return false;
    } finally {
      setAuthBusy(false);
    }
  }, [showToast]);

  const signOutGoogle = useCallback(async () => {
    await googleLogout();
    setGoogleUser(null);
    setGoogleToken(null);
    setSelectedSheet(null);
    showToast('info', 'Disconnected from Google Sheets.');
  }, [showToast]);

  const handleUnauthorizedToken = useCallback(() => {
    clearAccessToken();
    setGoogleToken(null);
    showToast('error', 'Your Google session expired. Please sign in again to continue.');
  }, [showToast]);

  const value: FinanceContextValue = {
    state,
    metrics,
    activePage,
    setActivePage,
    transactionModalOpen,
    editingTransaction,
    openAddTransaction,
    openEditTransaction,
    closeTransactionModal,
    presetTxnType,
    presetTxnCategory,
    sheetsModalOpen,
    setSheetsModalOpen,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    updateBudgetLimit,
    addGoal,
    updateGoal,
    deleteGoal,
    contributeToGoal,
    toggleLessonComplete,
    recordQuizResult,
    updatePlanner,
    toggleChallengeDate,
    applySheetImport,
    markSheetSynced,
    resetDemoData,
    toasts,
    showToast,
    dismissToast,
    confirmOptions,
    requestConfirm,
    closeConfirm,
    googleUser,
    googleToken,
    authBusy,
    selectedSheet,
    setSelectedSheet,
    signInWithGoogle,
    signOutGoogle,
    handleUnauthorizedToken,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
};

export const useFinance = (): FinanceContextValue => {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used inside FinanceProvider');
  return ctx;
};
