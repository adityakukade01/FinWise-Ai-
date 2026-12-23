export type TransactionType = 'income' | 'expense';

export type ExpenseCategory =
  | 'Food'
  | 'Travel'
  | 'Education'
  | 'Shopping'
  | 'Entertainment'
  | 'Bills'
  | 'Other';

export type IncomeCategory = 'Pocket Money' | 'Part-Time' | 'Scholarship' | 'Gift' | 'Other';

export type TransactionCategory = ExpenseCategory | IncomeCategory;

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  date: string; // YYYY-MM-DD
  description: string;
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  saved: number;
  targetDate: string; // YYYY-MM-DD
}

export type BudgetLimits = Record<ExpenseCategory, number>;

export type PageId =
  | 'dashboard'
  | 'planner'
  | 'transactions'
  | 'budget'
  | 'goals'
  | 'learn'
  | 'market'
  | 'sip'
  | 'coach'
  | 'challenges';

export interface PlannerProfile {
  availableMoney: number;
  role: 'student' | 'working';
  existingSavings: number;
  emergencyFundStatus: 'none' | 'partial' | 'ready';
  mainGoal: 'laptop' | 'emergency' | 'wealth' | 'education' | 'gadget';
  timeHorizon: 'short' | 'medium' | 'long';
  knowledgeLevel: 'beginner' | 'basic' | 'intermediate';
}

export interface PlannerSplit {
  savings: number;
  emergency: number;
  education: number;
  goals: number;
}

export interface PlannerState {
  profile: PlannerProfile;
  split: PlannerSplit;
  simYears: number;
  simReturn: number;
  lastSavedAt: string | null;
}

export interface ChallengeCheckIns {
  savings7Day: string[]; // YYYY-MM-DD dates checked in
  awareness30Day: string[]; // YYYY-MM-DD dates checked in
  expenseTrackBonus: number;
}

export interface FinanceState {
  transactions: Transaction[];
  goals: Goal[];
  budgets: BudgetLimits;
  completedLessons: string[];
  quizScores: Record<string, boolean>;
  planner: PlannerState;
  challenges: ChallengeCheckIns;
  streakDays: number;
  lastSheetSyncAt: string | null;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
  onConfirm: () => void | Promise<void>;
}

export interface SheetMetadata {
  id: string;
  name: string;
  url: string;
  modifiedTime?: string;
  tabNames?: string[];
}
