import {
  BudgetLimits,
  ExpenseCategory,
  FinanceState,
  Goal,
  IncomeCategory,
  PlannerProfile,
  PlannerSplit,
  Transaction,
} from '../types/finance';
import { getCurrentMonthPrefix, getTodayISO, offsetDaysISO, offsetMonthsISO } from '../utils/format';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food',
  'Travel',
  'Education',
  'Shopping',
  'Entertainment',
  'Bills',
  'Other',
];

export const INCOME_CATEGORIES: IncomeCategory[] = [
  'Pocket Money',
  'Part-Time',
  'Scholarship',
  'Gift',
  'Other',
];

export const CATEGORY_COLORS: Record<string, string> = {
  Food: '#38BDF8',
  Travel: '#2DD4BF',
  Education: '#34D399',
  Shopping: '#FBBF24',
  Entertainment: '#A78BFA',
  Bills: '#FB7185',
  Other: '#94A3B8',
  'Pocket Money': '#34D399',
  'Part-Time': '#2DD4BF',
  Scholarship: '#38BDF8',
  Gift: '#FBBF24',
};

export const DAILY_QUOTES: Array<{ quote: string; author: string }> = [
  {
    quote: 'Do not save what is left after spending, but spend what is left after saving.',
    author: 'Warren Buffett',
  },
  {
    quote: 'An investment in knowledge pays the best interest.',
    author: 'Benjamin Franklin',
  },
  {
    quote: 'Beware of little expenses; a small leak will sink a great ship.',
    author: 'Benjamin Franklin',
  },
  {
    quote: 'The habit of saving is itself an education; it fosters every virtue.',
    author: 'T. T. Munger',
  },
  {
    quote: 'Financial peace isn’t the acquisition of stuff. It’s learning to live on less than you make.',
    author: 'Dave Ramsey',
  },
  {
    quote: 'Small amounts saved consistently beat huge amounts promised tomorrow.',
    author: 'FinWise AI',
  },
  {
    quote: 'The best time to start learning about money was yesterday. The second best time is today.',
    author: 'FinWise AI',
  },
];

export const MONEY_TIPS: string[] = [
  'Try the 24-hour rule before buying anything non-essential over ₹300. Most impulse cravings fade overnight.',
  'Track your chai, canteen snacks, and auto rides for one week — small daily spends often add up faster than big bills.',
  'Keep your emergency fund in a separate savings account or sweep-in deposit so you never spend it by mistake.',
  'Even ₹500 a month in a disciplined learning habit compounds massively over 10 years of college and early career.',
  'Always split pocket money on Day 1: set aside savings first, then spend comfortably from what remains.',
  'Check student discounts on software, transport passes, and streaming plans before paying full price.',
  'Goal savings are not expenses — moving ₹200 toward a laptop still belongs to you!',
];

export const getDailyQuoteAndTip = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / 86400000);
  return {
    quote: DAILY_QUOTES[dayOfYear % DAILY_QUOTES.length],
    tip: MONEY_TIPS[dayOfYear % MONEY_TIPS.length],
  };
};

const monthDate = (day: number): string => {
  const prefix = getCurrentMonthPrefix();
  const today = Number(getTodayISO().slice(8, 10));
  const clamped = Math.max(1, Math.min(day, Math.max(1, today)));
  return `${prefix}-${String(clamped).padStart(2, '0')}`;
};

export const createSampleTransactions = (): Transaction[] => [
  {
    id: 'txn_income_1',
    type: 'income',
    amount: 5000,
    category: 'Pocket Money',
    date: monthDate(1),
    description: 'Monthly pocket money from home',
  },
  {
    id: 'txn_exp_1',
    type: 'expense',
    amount: 800,
    category: 'Food',
    date: monthDate(2),
    description: 'College canteen meals & weekend snacks',
  },
  {
    id: 'txn_exp_2',
    type: 'expense',
    amount: 400,
    category: 'Travel',
    date: monthDate(3),
    description: 'Metro card recharge & auto fares',
  },
  {
    id: 'txn_exp_3',
    type: 'expense',
    amount: 300,
    category: 'Education',
    date: monthDate(4),
    description: 'Notebooks, prints & reference notes',
  },
  {
    id: 'txn_exp_4',
    type: 'expense',
    amount: 200,
    category: 'Entertainment',
    date: monthDate(5),
    description: 'Movie ticket with friends',
  },
  {
    id: 'txn_exp_5',
    type: 'expense',
    amount: 200,
    category: 'Shopping',
    date: monthDate(6),
    description: 'Desk organizer & stationery',
  },
  {
    id: 'txn_exp_6',
    type: 'expense',
    amount: 100,
    category: 'Bills',
    date: monthDate(7),
    description: 'Mobile data pack top-up',
  },
];

export const createSampleGoals = (): Goal[] => [
  {
    id: 'goal_laptop',
    name: 'New Laptop',
    target: 60000,
    saved: 500,
    targetDate: offsetMonthsISO(18),
  },
  {
    id: 'goal_emergency',
    name: 'Emergency Fund',
    target: 10000,
    saved: 300,
    targetDate: offsetMonthsISO(8),
  },
  {
    id: 'goal_phone',
    name: 'New Smartphone',
    target: 20000,
    saved: 200,
    targetDate: offsetMonthsISO(10),
  },
  {
    id: 'goal_college',
    name: 'College Expenses',
    target: 5000,
    saved: 0,
    targetDate: offsetMonthsISO(4),
  },
];

export const createDefaultBudgets = (): BudgetLimits => ({
  Food: 1000,
  Travel: 500,
  Education: 400,
  Shopping: 300,
  Entertainment: 300,
  Bills: 200,
  Other: 300,
});

export const DEFAULT_PLANNER_PROFILE: PlannerProfile = {
  availableMoney: 3000,
  role: 'student',
  existingSavings: 1000,
  emergencyFundStatus: 'partial',
  mainGoal: 'laptop',
  timeHorizon: 'medium',
  knowledgeLevel: 'beginner',
};

export interface SplitRecommendation {
  percentages: PlannerSplit;
  reasons: string[];
}

export const computeRecommendedSplit = (profile: PlannerProfile): SplitRecommendation => {
  let savings = 40;
  let emergency = 20;
  let education = 20;
  let goals = 20;
  const reasons: string[] = [];

  if (profile.emergencyFundStatus === 'none') {
    emergency += 10;
    savings -= 5;
    goals -= 5;
    reasons.push('Increased Emergency Fund to cushion unexpected college or medical costs.');
  } else if (profile.emergencyFundStatus === 'ready') {
    emergency -= 10;
    savings += 5;
    goals += 5;
    reasons.push('Emergency cushion is ready, freeing up more for core savings and goals.');
  }

  if (profile.timeHorizon === 'short') {
    savings += 5;
    education -= 5;
    reasons.push('Short time horizon favours liquid savings over long-term learning allocations.');
  } else if (profile.timeHorizon === 'long') {
    education += 5;
    savings -= 5;
    reasons.push('Longer horizon creates space to build investing knowledge early.');
  }

  if (profile.knowledgeLevel === 'beginner' && education < 25) {
    education += 5;
    goals = Math.max(10, goals - 5);
    reasons.push('Added extra focus to Investment Education while starting from zero.');
  } else if (profile.knowledgeLevel === 'intermediate') {
    education = Math.max(10, education - 5);
    savings += 5;
    reasons.push('Solid basics allow shifting a bit more directly into Savings.');
  }

  if (profile.mainGoal === 'emergency' && emergency < 30) {
    emergency += 5;
    goals = Math.max(10, goals - 5);
    reasons.push('Prioritised Emergency Fund to match your selected main goal.');
  } else if ((profile.mainGoal === 'laptop' || profile.mainGoal === 'gadget') && goals < 25) {
    goals += 5;
    savings = Math.max(25, savings - 5);
    reasons.push('Boosted Personal Goals share to accelerate your target purchase.');
  } else if (profile.mainGoal === 'wealth' && savings < 45) {
    savings += 5;
    goals = Math.max(10, goals - 5);
    reasons.push('Increased core Savings allocation to focus on long-term wealth habits.');
  }

  // Normalize strictly to 100
  const total = savings + emergency + education + goals;
  if (total !== 100) {
    savings += 100 - total;
  }

  if (reasons.length === 0) {
    reasons.push('Using the balanced FinWise AI 40 / 20 / 20 / 20 starter split.');
  }

  return {
    percentages: { savings, emergency, education, goals },
    reasons,
  };
};

export const splitAmountsFromPercentages = (
  totalAmount: number,
  pct: PlannerSplit
): PlannerSplit => {
  const safeTotal = Math.max(0, Math.round(totalAmount));
  const savings = Math.round((safeTotal * pct.savings) / 100);
  const emergency = Math.round((safeTotal * pct.emergency) / 100);
  const education = Math.round((safeTotal * pct.education) / 100);
  const goals = safeTotal - savings - emergency - education;
  return { savings, emergency, education, goals: Math.max(0, goals) };
};

export const createInitialState = (): FinanceState => {
  const defaultPct = computeRecommendedSplit(DEFAULT_PLANNER_PROFILE).percentages;
  return {
    transactions: createSampleTransactions(),
    goals: createSampleGoals(),
    budgets: createDefaultBudgets(),
    completedLessons: ['intro-investing'],
    quizScores: { 'intro-investing': true },
    planner: {
      profile: DEFAULT_PLANNER_PROFILE,
      split: splitAmountsFromPercentages(3000, defaultPct),
      simYears: 5,
      simReturn: 10,
      lastSavedAt: null,
    },
    challenges: {
      savings7Day: [offsetDaysISO(-2), offsetDaysISO(-1)],
      awareness30Day: [offsetDaysISO(-3), offsetDaysISO(-2), offsetDaysISO(-1)],
      expenseTrackBonus: 0,
    },
    streakDays: 3,
    lastSheetSyncAt: null,
  };
};
