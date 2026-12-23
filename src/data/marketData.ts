export interface MarketIndex {
  id: string;
  symbol: string;
  name: string;
  value: number;
  previousClose: number;
  change: number;
  changePercent: number;
  status: string;
  series: Record<'1D' | '1W' | '1M' | '6M', Array<{ label: string; value: number }>>;
}

export interface WatchlistStock {
  id: string;
  ticker: string;
  name: string;
  sector: string;
  price: number;
  previousClose: number;
  changePercent: number;
  dayHigh: number;
  dayLow: number;
  note: string;
  sparkline: number[];
}

export const DEMO_INDICES: MarketIndex[] = [
  {
    id: 'nifty-50',
    symbol: 'NIFTY 50',
    name: 'NSE Benchmark 50',
    value: 24385.4,
    previousClose: 24210.8,
    change: 174.6,
    changePercent: 0.72,
    status: 'Demo · Closed',
    series: {
      '1D': [
        { label: '09:15', value: 24218 },
        { label: '10:30', value: 24264 },
        { label: '11:45', value: 24242 },
        { label: '13:00', value: 24312 },
        { label: '14:15', value: 24348 },
        { label: '15:30', value: 24385.4 },
      ],
      '1W': [
        { label: 'Mon', value: 24020 },
        { label: 'Tue', value: 24115 },
        { label: 'Wed', value: 24088 },
        { label: 'Thu', value: 24210.8 },
        { label: 'Fri', value: 24385.4 },
      ],
      '1M': [
        { label: 'Wk 1', value: 23680 },
        { label: 'Wk 2', value: 23890 },
        { label: 'Wk 3', value: 24120 },
        { label: 'Wk 4', value: 24385.4 },
      ],
      '6M': [
        { label: 'M1', value: 22650 },
        { label: 'M2', value: 22990 },
        { label: 'M3', value: 23340 },
        { label: 'M4', value: 23610 },
        { label: 'M5', value: 24015 },
        { label: 'M6', value: 24385.4 },
      ],
    },
  },
  {
    id: 'sensex',
    symbol: 'SENSEX',
    name: 'BSE Sensitive 30',
    value: 80142.65,
    previousClose: 79628.2,
    change: 514.45,
    changePercent: 0.65,
    status: 'Demo · Closed',
    series: {
      '1D': [
        { label: '09:15', value: 79645 },
        { label: '10:30', value: 79790 },
        { label: '11:45', value: 79730 },
        { label: '13:00', value: 79910 },
        { label: '14:15', value: 80045 },
        { label: '15:30', value: 80142.65 },
      ],
      '1W': [
        { label: 'Mon', value: 79050 },
        { label: 'Tue', value: 79320 },
        { label: 'Wed', value: 79185 },
        { label: 'Thu', value: 79628.2 },
        { label: 'Fri', value: 80142.65 },
      ],
      '1M': [
        { label: 'Wk 1', value: 78110 },
        { label: 'Wk 2', value: 78680 },
        { label: 'Wk 3', value: 79410 },
        { label: 'Wk 4', value: 80142.65 },
      ],
      '6M': [
        { label: 'M1', value: 74900 },
        { label: 'M2', value: 76020 },
        { label: 'M3', value: 76890 },
        { label: 'M4', value: 77950 },
        { label: 'M5', value: 79180 },
        { label: 'M6', value: 80142.65 },
      ],
    },
  },
  {
    id: 'bank-nifty',
    symbol: 'BANK NIFTY',
    name: 'NSE Banking Index',
    value: 52180.2,
    previousClose: 52340.5,
    change: -160.3,
    changePercent: -0.31,
    status: 'Demo · Closed',
    series: {
      '1D': [
        { label: '09:15', value: 52340 },
        { label: '10:30', value: 52295 },
        { label: '11:45', value: 52120 },
        { label: '13:00', value: 52210 },
        { label: '14:15', value: 52155 },
        { label: '15:30', value: 52180.2 },
      ],
      '1W': [
        { label: 'Mon', value: 52490 },
        { label: 'Tue', value: 52610 },
        { label: 'Wed', value: 52430 },
        { label: 'Thu', value: 52340.5 },
        { label: 'Fri', value: 52180.2 },
      ],
      '1M': [
        { label: 'Wk 1', value: 51720 },
        { label: 'Wk 2', value: 52480 },
        { label: 'Wk 3', value: 52550 },
        { label: 'Wk 4', value: 52180.2 },
      ],
      '6M': [
        { label: 'M1', value: 49200 },
        { label: 'M2', value: 50150 },
        { label: 'M3', value: 51090 },
        { label: 'M4', value: 51680 },
        { label: 'M5', value: 52410 },
        { label: 'M6', value: 52180.2 },
      ],
    },
  },
  {
    id: 'nifty-it',
    symbol: 'NIFTY IT',
    name: 'NSE Information Tech',
    value: 43260.75,
    previousClose: 42712.4,
    change: 548.35,
    changePercent: 1.28,
    status: 'Demo · Closed',
    series: {
      '1D': [
        { label: '09:15', value: 42740 },
        { label: '10:30', value: 42890 },
        { label: '11:45', value: 42960 },
        { label: '13:00', value: 43050 },
        { label: '14:15', value: 43190 },
        { label: '15:30', value: 43260.75 },
      ],
      '1W': [
        { label: 'Mon', value: 42150 },
        { label: 'Tue', value: 42400 },
        { label: 'Wed', value: 42580 },
        { label: 'Thu', value: 42712.4 },
        { label: 'Fri', value: 43260.75 },
      ],
      '1M': [
        { label: 'Wk 1', value: 41200 },
        { label: 'Wk 2', value: 41950 },
        { label: 'Wk 3', value: 42520 },
        { label: 'Wk 4', value: 43260.75 },
      ],
      '6M': [
        { label: 'M1', value: 38200 },
        { label: 'M2', value: 39120 },
        { label: 'M3', value: 40350 },
        { label: 'M4', value: 41010 },
        { label: 'M5', value: 42290 },
        { label: 'M6', value: 43260.75 },
      ],
    },
  },
];

export const DEMO_WATCHLIST: WatchlistStock[] = [
  {
    id: 'reliance',
    ticker: 'RELIANCE',
    name: 'Reliance Industries',
    sector: 'Energy & Retail',
    price: 2948.5,
    previousClose: 2921.0,
    changePercent: 0.94,
    dayHigh: 2962.0,
    dayLow: 2914.5,
    note: 'Sample conglomerate holding spanning telecom, retail, and energy.',
    sparkline: [2910, 2922, 2918, 2936, 2941, 2948.5],
  },
  {
    id: 'tcs',
    ticker: 'TCS',
    name: 'Tata Consultancy Services',
    sector: 'IT Services',
    price: 4182.2,
    previousClose: 4126.8,
    changePercent: 1.34,
    dayHigh: 4198.0,
    dayLow: 4120.0,
    note: 'Sample global software & consulting leader in the Nifty IT index.',
    sparkline: [4118, 4135, 4149, 4155, 4172, 4182.2],
  },
  {
    id: 'infosys',
    ticker: 'INFY',
    name: 'Infosys',
    sector: 'IT Services',
    price: 1896.4,
    previousClose: 1874.1,
    changePercent: 1.19,
    dayHigh: 1905.0,
    dayLow: 1869.0,
    note: 'Sample Bengaluru-headquartered IT services benchmark stock.',
    sparkline: [1870, 1878, 1882, 1879, 1889, 1896.4],
  },
  {
    id: 'hdfc',
    ticker: 'HDFCBANK',
    name: 'HDFC Bank',
    sector: 'Banking',
    price: 1712.8,
    previousClose: 1720.5,
    changePercent: -0.45,
    dayHigh: 1726.0,
    dayLow: 1705.2,
    note: 'Sample large private-sector bank heavily weighted in Bank Nifty.',
    sparkline: [1724, 1721, 1718, 1711, 1715, 1712.8],
  },
  {
    id: 'icici',
    ticker: 'ICICIBANK',
    name: 'ICICI Bank',
    sector: 'Banking',
    price: 1284.6,
    previousClose: 1280.0,
    changePercent: 0.36,
    dayHigh: 1291.0,
    dayLow: 1274.5,
    note: 'Sample private banking example representing retail & corporate credit.',
    sparkline: [1278, 1281, 1279, 1285, 1282, 1284.6],
  },
  {
    id: 'itc',
    ticker: 'ITC',
    name: 'ITC Limited',
    sector: 'FMCG & Consumer',
    price: 492.3,
    previousClose: 494.0,
    changePercent: -0.34,
    dayHigh: 496.5,
    dayLow: 490.2,
    note: 'Sample consumer goods conglomerate often studied for dividend history.',
    sparkline: [495, 494, 493, 491, 493, 492.3],
  },
];
