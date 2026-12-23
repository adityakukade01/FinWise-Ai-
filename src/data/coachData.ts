export interface CoachQA {
  id: string;
  question: string;
  keywords: string[];
  answer: string[];
}

export const COACH_SUGGESTIONS: CoachQA[] = [
  {
    id: 'manage-1000',
    question: 'How should I manage ₹1,000?',
    keywords: ['1000', '1,000', 'manage', 'split', 'allocate'],
    answer: [
      'A simple educational starter split for ₹1,000 is the 40 / 20 / 20 / 20 rule:',
      '• ₹400 (40%) → Core Savings for future stability\n• ₹200 (20%) → Emergency Fund buffer for surprises\n• ₹200 (20%) → Investment Education (books, courses, or paper practice)\n• ₹200 (20%) → Personal Goals (laptop, smartphone, or college gear)',
      'Try customising this inside the Pocket Money Planner! Note: these splits are educational examples, not personalized financial advice.',
    ],
  },
  {
    id: 'what-is-sip',
    question: 'What is SIP?',
    keywords: ['sip', 'systematic', 'mutual fund', 'monthly invest'],
    answer: [
      'SIP stands for Systematic Investment Plan. It is simply a disciplined way to invest a fixed rupee amount (like ₹500) every month into a mutual fund.',
      'When market prices dip, the same ₹500 buys more units; when prices climb, it buys fewer. Over years this is called Rupee Cost Averaging.',
      'Head to the SIP Calculator to explore hypothetical long-term numbers — remember returns are market-linked and never guaranteed.',
    ],
  },
  {
    id: 'emergency-fund',
    question: 'What is an emergency fund?',
    keywords: ['emergency', 'rainy day', 'safety net', 'urgent'],
    answer: [
      'An emergency fund is cash kept safely aside strictly for unexpected necessities — like a sudden phone screen crack, urgent travel home, or medical bill.',
      'As a student, starting with a mini goal of ₹2,000 and gradually growing it toward ₹10,000 keeps surprises from wrecking your monthly budget.',
      'Always keep it liquid and separate from your everyday canteen or shopping money.',
    ],
  },
  {
    id: 'compound-interest',
    question: 'How does compound interest work?',
    keywords: ['compound', 'interest', 'snowball', 'growth'],
    answer: [
      'Compound interest means you earn returns not just on the money you put in, but also on the returns you earned earlier.',
      'In the first couple of years the extra boost looks modest, but over 10 to 20 years it curves sharply upward like a rolling snowball.',
      'That is why learning the habit of saving small amounts early is one of a student’s biggest superpowers.',
    ],
  },
  {
    id: 'stock-market',
    question: 'What is the stock market?',
    keywords: ['stock', 'market', 'share', 'nifty', 'sensex', 'nse', 'bse'],
    answer: [
      'The stock market is an organized platform where people buy and sell tiny slices of ownership (shares) in publicly listed companies.',
      'In India, NSE and BSE are the two main exchanges, regulated by SEBI. Nifty 50 tracks 50 major NSE companies and Sensex tracks 30 major BSE companies.',
      'Open the Learn page for visual lessons and quizzes on shares, index funds, and diversification!',
    ],
  },
  {
    id: 'students-save',
    question: 'How can students save money?',
    keywords: ['student', 'save money', 'pocket money', 'tips', 'cut expense'],
    answer: [
      'Four practical student habits that actually stick:',
      '1. Save first on Day 1 before spending begins.\n2. Track tiny daily spends (chai, snacks, auto rides) in Transactions.\n3. Use the 24-hour rule before non-essential online shopping.\n4. Take advantage of student discounts on software, transport passes, and books.',
      'Try joining the 7-Day Savings Challenge on the Challenges page to turn saving into a streak!',
    ],
  },
];

export const COACH_FALLBACK = [
  'I am a Demo Financial Coach with prewritten educational answers (an AI provider is not connected).',
  'I can best help with questions about managing ₹1,000, SIPs, emergency funds, compound interest, the stock market, and practical student saving habits.',
  'Tap one of the suggested questions above, or explore the Pocket Money Planner and Learn modules for interactive guidance!',
];

export const getCoachResponse = (input: string): string[] => {
  const normalized = input.toLowerCase().trim();
  if (!normalized) return COACH_FALLBACK;

  // Check exact or high-confidence match
  const exact = COACH_SUGGESTIONS.find(
    (item) => item.question.toLowerCase() === normalized
  );
  if (exact) return exact.answer;

  let bestMatch: CoachQA | null = null;
  let bestScore = 0;

  for (const item of COACH_SUGGESTIONS) {
    let score = 0;
    for (const kw of item.keywords) {
      if (normalized.includes(kw)) {
        score += kw.length > 4 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = item;
    }
  }

  return bestMatch && bestScore > 0 ? bestMatch.answer : COACH_FALLBACK;
};
