export interface LessonQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonItem {
  id: string;
  title: string;
  category: 'Foundations' | 'Stock Market' | 'Funds & SIP' | 'Safety & Habits';
  readMinutes: number;
  summary: string;
  explanation: string[];
  indianExample: {
    title: string;
    body: string;
  };
  takeaways: string[];
  quiz: LessonQuiz;
  isStockConcept?: boolean;
}

export const LESSONS: LessonItem[] = [
  {
    id: 'intro-investing',
    title: 'Introduction to Investing',
    category: 'Foundations',
    readMinutes: 3,
    summary: 'Learn how putting your money to work helps beat rising prices over time.',
    explanation: [
      'Investing means buying assets — such as equity funds, government bonds, or shares — with the goal of growing your money faster than prices rise.',
      'Unlike spending, invested money aims to earn returns over years. The earlier a student starts learning the habit, the more time compounding has to work.',
    ],
    indianExample: {
      title: 'Canteen Tea vs. Time',
      body: 'A cup of chai that cost ₹5 in 2010 often costs ₹15 today. Idle cash loses buying power over time, while investments aim to preserve and grow it over long horizons.',
    },
    takeaways: [
      'Investing puts saved money to work for long-term goals.',
      'Returns are never guaranteed — time and patience reduce short-term noise.',
      'Start by building an emergency buffer before investing.',
    ],
    quiz: {
      question: 'What is the main goal of investing compared to keeping cash idle?',
      options: [
        'To spend more money every weekend',
        'To grow purchasing power over time and aim to beat inflation',
        'To guarantee doubling money in one week',
      ],
      correctIndex: 1,
      explanation: 'Investing aims to grow money over the long run so inflation does not silently shrink its buying power.',
    },
  },
  {
    id: 'stock-market',
    title: 'Stock Market',
    category: 'Stock Market',
    readMinutes: 4,
    summary: 'Understand the marketplace where buyers and sellers trade parts of companies.',
    explanation: [
      'A stock market is an organized platform where investors buy and sell ownership pieces of publicly listed companies.',
      'In India, the two major stock exchanges are NSE (National Stock Exchange) and BSE (Bombay Stock Exchange), regulated by SEBI to protect investors.',
    ],
    indianExample: {
      title: 'NSE & BSE in Mumbai',
      body: 'Think of NSE and BSE like a digital mandi for companies. Prices move based on company profits, economic news, and buyer-seller demand.',
    },
    takeaways: [
      'India’s primary exchanges are NSE and BSE.',
      'SEBI regulates markets to ensure fair and transparent trading.',
      'It is not a casino — long-term prices follow business growth.',
    ],
    quiz: {
      question: 'Which organization regulates the stock market in India?',
      options: ['IRCTC', 'SEBI', 'FSSAI'],
      correctIndex: 1,
      explanation: 'SEBI (Securities and Exchange Board of India) regulates India’s stock exchanges and protects investors.',
    },
    isStockConcept: true,
  },
  {
    id: 'shares',
    title: 'Shares (Equities)',
    category: 'Stock Market',
    readMinutes: 3,
    summary: 'What it really means to own a tiny slice of a real business.',
    explanation: [
      'A share represents one unit of ownership in a company. When you buy shares of a business, you become a shareholder.',
      'If the company grows its sales and profits over years, the value of its shares can rise — and some companies also pay a slice of profits as dividends.',
    ],
    indianExample: {
      title: 'Owning Everyday Brands',
      body: 'If you buy 1 share of a company like TCS or ITC through a demat account, you technically own a tiny part of that company — though single shares carry higher risk than diversified funds.',
    },
    takeaways: [
      'One share = one unit of ownership in a company.',
      'Shareholders may benefit from price growth and dividends.',
      'Share prices can also fall if the company struggles.',
    ],
    quiz: {
      question: 'When you buy a share of a company, what do you own?',
      options: [
        'A loan receipt with guaranteed interest',
        'A small portion of ownership in that company',
        'A free product voucher from the store',
      ],
      correctIndex: 1,
      explanation: 'Buying a share makes you a part-owner (shareholder) in that business.',
    },
    isStockConcept: true,
  },
  {
    id: 'mutual-funds',
    title: 'Mutual Funds',
    category: 'Funds & SIP',
    readMinutes: 4,
    summary: 'Pool money with many investors to own a basket of companies at once.',
    explanation: [
      'A mutual fund collects money from thousands of investors and invests it into a diversified basket of shares, bonds, or both.',
      'Professional fund managers handle the research and buying, and investors receive "units" whose daily value is called NAV (Net Asset Value).',
    ],
    indianExample: {
      title: 'Pizza Slice Analogy',
      body: 'Instead of buying an entire expensive laptop or 50 costly stocks yourself, a mutual fund lets you invest ₹500 to hold tiny slices of 30–50 companies together.',
    },
    takeaways: [
      'Mutual funds provide instant diversification for small amounts.',
      'NAV reflects the value of one fund unit each trading day.',
      'Always compare expense ratios and match the fund to your goal horizon.',
    ],
    quiz: {
      question: 'What is the biggest advantage of a mutual fund for beginners?',
      options: [
        'Zero possibility of any loss',
        'Built-in diversification even with small amounts like ₹500',
        'Guaranteed 30% yearly profit',
      ],
      correctIndex: 1,
      explanation: 'Mutual funds spread your money across many holdings, lowering the risk of relying on a single company.',
    },
  },
  {
    id: 'sip',
    title: 'SIP (Systematic Investment Plan)',
    category: 'Funds & SIP',
    readMinutes: 3,
    summary: 'A disciplined way to invest a fixed amount every month automatically.',
    explanation: [
      'A SIP is not a product itself — it is a method of investing a fixed sum (for example ₹500) every month into a mutual fund.',
      'Because you invest during both highs and lows, you buy more units when prices dip and fewer when prices jump. This is called Rupee Cost Averaging.',
    ],
    indianExample: {
      title: 'Monthly Pocket Money Habit',
      body: 'Setting aside ₹500 on the 5th of every month turns saving into an automatic habit, just like paying a mobile recharge — without trying to guess market highs.',
    },
    takeaways: [
      'SIP builds consistency and removes emotional guesswork.',
      'Rupee cost averaging smooths out your average purchase cost.',
      'Use the FinWise AI SIP Calculator to explore hypothetical long-term growth.',
    ],
    quiz: {
      question: 'What does Rupee Cost Averaging in a SIP do?',
      options: [
        'Buys more units when prices are lower and fewer when higher',
        'Locks your money away forever',
        'Eliminates market risk completely',
      ],
      correctIndex: 0,
      explanation: 'Investing a fixed rupee amount regularly automatically buys more units during dips, averaging out your cost.',
    },
  },
  {
    id: 'index-funds',
    title: 'Index Funds',
    category: 'Funds & SIP',
    readMinutes: 3,
    summary: 'Low-cost funds that simply mirror major market indices like Nifty 50.',
    explanation: [
      'An index fund passively copies a market index rather than paying a manager to guess which stocks will win.',
      'Because no active stock-picking is needed, index funds usually have very low fees (expense ratios) and offer broad exposure to top companies.',
    ],
    indianExample: {
      title: 'Tracking India’s Top 50',
      body: 'A Nifty 50 Index Fund holds the same 50 large Indian companies as the Nifty 50 index in the same proportions.',
    },
    takeaways: [
      'Passive management usually means lower annual costs.',
      'Tracks the overall market rather than trying to beat it.',
      'Popular starting concept for long-term learners.',
    ],
    quiz: {
      question: 'Why do index funds typically charge lower fees than active funds?',
      options: [
        'They copy an existing index instead of active stock-picking',
        'They are only open for one day a year',
        'They never hold more than one company',
      ],
      correctIndex: 0,
      explanation: 'Because index funds passively track a benchmark index, research and management costs stay low.',
    },
    isStockConcept: true,
  },
  {
    id: 'nifty-50',
    title: 'Nifty 50',
    category: 'Stock Market',
    readMinutes: 3,
    summary: 'India’s benchmark index tracking 50 large companies on the NSE.',
    explanation: [
      'Nifty 50 is the flagship stock market index of the National Stock Exchange (NSE). It measures the combined performance of 50 major, widely traded Indian companies across sectors.',
      'Think of it like a class scorecard — it shows how the biggest Indian businesses as a group are moving.',
    ],
    indianExample: {
      title: 'Sectors Inside Nifty 50',
      body: 'Companies across banking (HDFC Bank, ICICI Bank), IT (TCS, Infosys), consumer goods (ITC), and energy (Reliance) all shape the Nifty 50 score.',
    },
    takeaways: [
      'Measures 50 large Indian companies listed on NSE.',
      'Represents multiple sectors, not just one industry.',
      'Used as a yardstick to judge how Indian equities perform.',
    ],
    quiz: {
      question: 'How many companies make up the Nifty 50 index?',
      options: ['30', '50', '100'],
      correctIndex: 1,
      explanation: 'Nifty 50 tracks 50 large, liquid Indian companies listed on the NSE.',
    },
    isStockConcept: true,
  },
  {
    id: 'sensex',
    title: 'Sensex',
    category: 'Stock Market',
    readMinutes: 3,
    summary: 'The historic BSE index following 30 leading Indian companies.',
    explanation: [
      'Sensex (Sensitive Index) is the benchmark index of the Bombay Stock Exchange (BSE), Asia’s oldest stock exchange.',
      'It tracks 30 large, well-established companies and has been a key indicator of Indian market mood for decades.',
    ],
    indianExample: {
      title: 'News Headlines Explained',
      body: 'When TV news says "Sensex rose 400 points today," it means the combined value weighted across those 30 major BSE companies moved up overall.',
    },
    takeaways: [
      'Sensex belongs to the BSE and tracks 30 large companies.',
      'Nifty 50 (NSE, 50 companies) and Sensex (BSE, 30 companies) usually move similarly.',
      'Short-term daily point jumps matter far less than multi-year trends.',
    ],
    quiz: {
      question: 'Sensex is the benchmark index of which exchange?',
      options: ['BSE (Bombay Stock Exchange)', 'RBI', 'NASDAQ'],
      correctIndex: 0,
      explanation: 'Sensex tracks 30 prominent companies listed on the Bombay Stock Exchange (BSE).',
    },
    isStockConcept: true,
  },
  {
    id: 'inflation',
    title: 'Inflation',
    category: 'Foundations',
    readMinutes: 3,
    summary: 'Why the same ₹100 buys fewer samosas or notebooks every few years.',
    explanation: [
      'Inflation is the gradual rise in the prices of everyday goods and services over time. It silently reduces what each rupee can buy.',
      'If your savings earn 3% interest while prices climb 6% a year, your real buying power shrinks.',
    ],
    indianExample: {
      title: 'College Hostel & Exam Fees',
      body: 'If a semester fee is ₹50,000 today and rises 6% every year, in 10 years it could cost roughly ₹89,500 — showing why planning ahead matters.',
    },
    takeaways: [
      'Inflation shrinks the purchasing power of idle cash.',
      'Compare returns after subtracting inflation ("real return").',
      'Planning long-term goals should account for higher future costs.',
    ],
    quiz: {
      question: 'If inflation is 6% and your cash earns 0%, what happens to its buying power after a year?',
      options: [
        'It stays completely unchanged',
        'It buys roughly 6% less than before',
        'It doubles automatically',
      ],
      correctIndex: 1,
      explanation: 'Rising prices mean the same ₹100 buys less stuff over time.',
    },
  },
  {
    id: 'compound-interest',
    title: 'Compound Interest',
    category: 'Foundations',
    readMinutes: 4,
    summary: 'How earning returns on your previous returns builds a snowball effect.',
    explanation: [
      'Simple interest grows only on the original amount you put in. Compound interest earns returns on both your original money and the returns already earned.',
      'Over 1–2 years compounding feels small. Over 10–25 years it bends upward steeply — making starting early a student’s biggest superpower.',
    ],
    indianExample: {
      title: 'Snowball of ₹500/Month',
      body: 'Saving ₹500/month for 20 years sets aside ₹1,20,000. At a hypothetical 10% yearly return compounded monthly, the illustrative final value grows to over ₹3,80,000 — returns are not guaranteed.',
    },
    takeaways: [
      'Time is the strongest multiplier in compounding.',
      'Returns reinvested earn their own returns over time.',
      'Starting small early often beats starting big late.',
    ],
    quiz: {
      question: 'Which factor supercharges compound interest the most?',
      options: [
        'Checking prices every 10 minutes',
        'Giving your money many uninterrupted years to grow',
        'Withdrawing profits every month',
      ],
      correctIndex: 1,
      explanation: 'Compounding accelerates sharply over longer periods as gains start generating their own gains.',
    },
  },
  {
    id: 'diversification',
    title: 'Diversification',
    category: 'Funds & SIP',
    readMinutes: 3,
    summary: 'Don’t put all your pocket money eggs in one single basket.',
    explanation: [
      'Diversification means spreading money across different companies, sectors, and asset types (like equity, debt, and cash savings).',
      'If one company or sector has a rough year, stronger performers can help soften the drop.',
    ],
    indianExample: {
      title: 'Balanced Tiffin Box',
      body: 'Just like a balanced tiffin doesn’t contain only pickle, a diversified portfolio mixes banking, tech, consumer brands, and safe savings buffers.',
    },
    takeaways: [
      'Diversification lowers the damage from any single failure.',
      'Index funds and mutual funds automate diversification.',
      'It reduces risk, though it cannot remove overall market swings.',
    ],
    quiz: {
      question: 'What is the core idea behind diversification?',
      options: [
        'Putting 100% of money into one trending tip',
        'Spreading money across different assets and sectors to lower risk',
        'Never saving in more than one place',
      ],
      correctIndex: 1,
      explanation: 'Spreading investments ensures one bad outcome doesn’t wipe out everything.',
    },
  },
  {
    id: 'risk-vs-return',
    title: 'Risk vs Return',
    category: 'Foundations',
    readMinutes: 3,
    summary: 'Why higher potential reward always travels with higher uncertainty.',
    explanation: [
      'Risk is the chance that your investment loses value or falls short of expectations. Potential return is the reward you hope to earn for taking that uncertainty.',
      'Savings accounts carry low risk and modest returns. Equities carry higher ups and downs but higher historical long-term return potential.',
    ],
    indianExample: {
      title: 'Fixed Deposit vs. Equity',
      body: 'A college laptop needed in 6 months belongs in safe savings — not volatile stocks. Money for a goal 10 years away can ride out bumps better.',
    },
    takeaways: [
      'Be skeptical of anything promising "high guaranteed returns with zero risk."',
      'Match risk level to when you actually need the money.',
      'Short goals need safety; long goals can explore growth assets.',
    ],
    quiz: {
      question: 'If someone promises 25% guaranteed return every month with zero risk, it is likely:',
      options: [
        'A completely safe student offer',
        'A warning sign of a scam or misleading claim',
        'Standard savings account interest',
      ],
      correctIndex: 1,
      explanation: 'In real finance, higher potential returns always involve higher risk and uncertainty.',
    },
  },
  {
    id: 'emergency-funds',
    title: 'Emergency Funds',
    category: 'Safety & Habits',
    readMinutes: 3,
    summary: 'Your personal safety net for unexpected repairs, health bills, or urgent trips.',
    explanation: [
      'An emergency fund is money parked strictly for genuine surprises — like a sudden phone screen crack, medical expense, or urgent train ticket home.',
      'For students, even ₹3,000 to ₹10,000 saved separately brings huge peace of mind and stops you from borrowing at high interest.',
    ],
    indianExample: {
      title: 'Monsoon Laptop Repair',
      body: 'If rain damages your laptop charger right before exams, an emergency fund covers the ₹2,500 fix calmly without wrecking your entire monthly food budget.',
    },
    takeaways: [
      'Keep emergency money safe, easy to access, and separate from spending.',
      'Start with a mini-target like ₹2,000, then grow toward ₹10,000+.',
      'Concert tickets and sales are NOT emergencies!',
    ],
    quiz: {
      question: 'Which of these is a valid use of your emergency fund?',
      options: [
        'A surprise festival flash sale on sneakers',
        'An urgent unexpected medical or laptop repair bill',
        'Ordering extra takeout for a weekend party',
      ],
      correctIndex: 1,
      explanation: 'Emergency funds exist strictly for unexpected, urgent necessities.',
    },
  },
  {
    id: 'saving-vs-investing',
    title: 'Saving vs Investing',
    category: 'Safety & Habits',
    readMinutes: 3,
    summary: 'Know when to protect your cash safely and when to let it grow.',
    explanation: [
      'Saving sets cash aside in safe, liquid places (like a savings account or RD) for short-term needs and emergencies. Priority #1 is protecting the amount.',
      'Investing buys growth-oriented assets for goals years away. Priority #1 is growing purchasing power over time, accepting short-term ups and downs.',
    ],
    indianExample: {
      title: 'Two Buckets Strategy',
      body: 'College exam fees due in 4 months go into Saving. Wealth you want after graduation in 7+ years can go into Investing concepts like diversified index funds.',
    },
    takeaways: [
      'Saving = short-term safety & instant access.',
      'Investing = long-term growth with market ups and downs.',
      'Healthy personal finance uses both buckets together.',
    ],
    quiz: {
      question: 'Where does money you definitely need in 3 months belong?',
      options: [
        'Safe, liquid savings',
        'High-risk speculative stocks',
        'Unverified online tips',
      ],
      correctIndex: 0,
      explanation: 'Short-term deadlines cannot afford sudden market drops, so safe savings protect your goal.',
    },
  },
];
