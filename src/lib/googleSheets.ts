import {
  BudgetLimits,
  ExpenseCategory,
  FinanceState,
  Goal,
  SheetMetadata,
  Transaction,
  TransactionCategory,
  TransactionType,
} from '../types/finance';
import { createDefaultBudgets, EXPENSE_CATEGORIES } from '../data/sampleData';
import { createId, getTodayISO } from '../utils/format';

export class SheetsApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'SheetsApiError';
    this.status = status;
  }
}

const DRIVE_API = 'https://www.googleapis.com/drive/v3';
const SHEETS_API = 'https://sheets.googleapis.com/v4/spreadsheets';

const REQUIRED_TABS = [
  'Transactions',
  'Goals',
  'Budgets',
  'Planner',
  'Progress',
] as const;

async function fetchJson<T>(url: string, token: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    let message = `Google API request failed (${res.status})`;
    try {
      const errBody = (await res.json()) as { error?: { message?: string } };
      if (errBody?.error?.message) {
        message = errBody.error.message;
      }
    } catch {
      // keep default message
    }
    throw new SheetsApiError(message, res.status);
  }
  return (await res.json()) as T;
}

/** Searches Google Drive metadata for spreadsheets matching "FinWise Ai" (or "FinWise") */
export async function findFinWiseSheets(token: string): Promise<SheetMetadata[]> {
  const query = encodeURIComponent(
    "mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false and name contains 'FinWise'"
  );
  const fields = encodeURIComponent('files(id,name,modifiedTime,webViewLink)');
  const url = `${DRIVE_API}/files?q=${query}&orderBy=modifiedTime%20desc&pageSize=15&fields=${fields}`;

  const data = await fetchJson<{
    files?: Array<{
      id: string;
      name: string;
      modifiedTime?: string;
      webViewLink?: string;
    }>;
  }>(url, token);

  return (data.files ?? []).map((f) => ({
    id: f.id,
    name: f.name,
    modifiedTime: f.modifiedTime,
    url: f.webViewLink || `https://docs.google.com/spreadsheets/d/${f.id}/edit`,
  }));
}

/** Fetches spreadsheet title and actual tab names (never hardcodes "Sheet1") */
export async function getSpreadsheetMetadata(
  token: string,
  spreadsheetId: string
): Promise<SheetMetadata> {
  const url = `${SHEETS_API}/${spreadsheetId}?fields=spreadsheetId,properties.title,spreadsheetUrl,sheets.properties.title`;
  const data = await fetchJson<{
    spreadsheetId: string;
    properties?: { title?: string };
    spreadsheetUrl?: string;
    sheets?: Array<{ properties?: { title?: string } }>;
  }>(url, token);

  return {
    id: data.spreadsheetId,
    name: data.properties?.title || 'Untitled Spreadsheet',
    url:
      data.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
    tabNames: (data.sheets ?? [])
      .map((s) => s.properties?.title)
      .filter((t): t is string => Boolean(t)),
  };
}

/** Creates a new "FinWise Ai" spreadsheet if the user doesn't have one accessible yet */
export async function createFinWiseSpreadsheet(token: string): Promise<SheetMetadata> {
  const body = {
    properties: { title: 'FinWise Ai' },
    sheets: REQUIRED_TABS.map((title) => ({ properties: { title } })),
  };
  const data = await fetchJson<{
    spreadsheetId: string;
    properties?: { title?: string };
    spreadsheetUrl?: string;
    sheets?: Array<{ properties?: { title?: string } }>;
  }>(SHEETS_API, token, {
    method: 'POST',
    body: JSON.stringify(body),
  });

  return {
    id: data.spreadsheetId,
    name: data.properties?.title || 'FinWise Ai',
    url:
      data.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
    tabNames: (data.sheets ?? [])
      .map((s) => s.properties?.title)
      .filter((t): t is string => Boolean(t)),
  };
}

/** Ensures all required FinWise tabs exist on the target spreadsheet */
async function ensureTabsExist(
  token: string,
  spreadsheetId: string,
  existingTabs: string[]
): Promise<string[]> {
  const existingSet = new Set(existingTabs);
  const missing = REQUIRED_TABS.filter((tab) => !existingSet.has(tab));
  if (missing.length === 0) return existingTabs;

  await fetchJson(`${SHEETS_API}/${spreadsheetId}:batchUpdate`, token, {
    method: 'POST',
    body: JSON.stringify({
      requests: missing.map((title) => ({
        addSheet: { properties: { title } },
      })),
    }),
  });

  return [...existingTabs, ...missing];
}

/** Syncs full app state (transactions, goals, budgets, planner, progress) into the Google Sheet */
export async function pushStateToSheet(
  token: string,
  spreadsheetId: string,
  state: FinanceState
): Promise<{ tabCount: number; updatedAt: string; tabNames: string[] }> {
  const meta = await getSpreadsheetMetadata(token, spreadsheetId);
  const tabNames = await ensureTabsExist(token, spreadsheetId, meta.tabNames ?? []);

  const transactionsRows: (string | number)[][] = [
    ['ID', 'Type', 'Amount (INR)', 'Category', 'Date', 'Description'],
    ...state.transactions.map((t) => [
      t.id,
      t.type,
      t.amount,
      t.category,
      t.date,
      t.description,
    ]),
  ];

  const goalsRows: (string | number)[][] = [
    ['ID', 'Goal Name', 'Target (INR)', 'Saved (INR)', 'Target Date', 'Progress %'],
    ...state.goals.map((g) => [
      g.id,
      g.name,
      g.target,
      g.saved,
      g.targetDate,
      g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0,
    ]),
  ];

  const budgetRows: (string | number)[][] = [
    ['Category', 'Monthly Limit (INR)'],
    ...EXPENSE_CATEGORIES.map((cat) => [cat, state.budgets[cat] ?? 0]),
  ];

  const plannerRows: (string | number)[][] = [
    ['Field', 'Value'],
    ['Available Money (INR)', state.planner.profile.availableMoney],
    ['Role', state.planner.profile.role],
    ['Existing Savings (INR)', state.planner.profile.existingSavings],
    ['Emergency Fund Status', state.planner.profile.emergencyFundStatus],
    ['Main Goal', state.planner.profile.mainGoal],
    ['Time Horizon', state.planner.profile.timeHorizon],
    ['Investing Knowledge', state.planner.profile.knowledgeLevel],
    ['Split: Savings (INR)', state.planner.split.savings],
    ['Split: Emergency Fund (INR)', state.planner.split.emergency],
    ['Split: Investment Education (INR)', state.planner.split.education],
    ['Split: Personal Goals (INR)', state.planner.split.goals],
    ['Simulator Years', state.planner.simYears],
    ['Simulator Assumed Return (%)', state.planner.simReturn],
  ];

  const progressRows: (string | number)[][] = [
    ['Key', 'Value'],
    ['Completed Lessons', state.completedLessons.join(',')],
    ['Streak Days', state.streakDays],
    ['7-Day Savings Check-ins', state.challenges.savings7Day.join(',')],
    ['30-Day Awareness Check-ins', state.challenges.awareness30Day.join(',')],
    ['Last Synced (ISO)', new Date().toISOString()],
  ];

  // Clear existing ranges first so deleted rows don't remain stale
  await fetchJson(`${SHEETS_API}/${spreadsheetId}/values:batchClear`, token, {
    method: 'POST',
    body: JSON.stringify({
      ranges: REQUIRED_TABS.map((t) => `'${t}'!A1:Z500`),
    }),
  });

  await fetchJson(`${SHEETS_API}/${spreadsheetId}/values:batchUpdate`, token, {
    method: 'POST',
    body: JSON.stringify({
      valueInputOption: 'USER_ENTERED',
      data: [
        { range: "'Transactions'!A1", values: transactionsRows },
        { range: "'Goals'!A1", values: goalsRows },
        { range: "'Budgets'!A1", values: budgetRows },
        { range: "'Planner'!A1", values: plannerRows },
        { range: "'Progress'!A1", values: progressRows },
      ],
    }),
  });

  return {
    tabCount: REQUIRED_TABS.length,
    updatedAt: new Date().toISOString(),
    tabNames,
  };
}

/** Pulls FinWise data from the target Google Sheet (only updates sections that exist and have valid rows) */
export async function pullStateFromSheet(
  token: string,
  spreadsheetId: string
): Promise<{
  transactions?: Transaction[];
  goals?: Goal[];
  budgets?: BudgetLimits;
  completedLessons?: string[];
  summary: string;
}> {
  const meta = await getSpreadsheetMetadata(token, spreadsheetId);
  const existing = new Set(meta.tabNames ?? []);
  const rangesToFetch = REQUIRED_TABS.filter((t) => existing.has(t)).map(
    (t) => `'${t}'!A1:F500`
  );

  if (rangesToFetch.length === 0) {
    return {
      summary: 'Your spreadsheet does not have FinWise tabs yet. Push your current data first to initialize it.',
    };
  }

  const params = rangesToFetch
    .map((r) => `ranges=${encodeURIComponent(r)}`)
    .join('&');
  const data = await fetchJson<{
    valueRanges?: Array<{ range: string; values?: string[][] }>;
  }>(`${SHEETS_API}/${spreadsheetId}/values:batchGet?${params}`, token);

  const byTab: Record<string, string[][]> = {};
  for (const vr of data.valueRanges ?? []) {
    const match = vr.range.match(/^'?([^'!]+)'?!/);
    if (match && match[1]) {
      byTab[match[1]] = vr.values ?? [];
    }
  }

  const result: {
    transactions?: Transaction[];
    goals?: Goal[];
    budgets?: BudgetLimits;
    completedLessons?: string[];
    summary: string;
  } = { summary: '' };

  const importedParts: string[] = [];

  // Transactions
  const txnRows = byTab['Transactions'] ?? [];
  if (txnRows.length > 1) {
    const parsedTxns: Transaction[] = [];
    for (const row of txnRows.slice(1)) {
      const rawType = (row[1] ?? '').toLowerCase().trim();
      const type: TransactionType = rawType === 'income' ? 'income' : 'expense';
      const amount = Number(String(row[2] ?? '').replace(/[^0-9.-]/g, ''));
      if (!Number.isFinite(amount) || amount <= 0) continue;
      parsedTxns.push({
        id: row[0]?.trim() || createId('txn'),
        type,
        amount: Math.round(amount),
        category: (row[3]?.trim() || (type === 'income' ? 'Pocket Money' : 'Other')) as TransactionCategory,
        date: row[4]?.trim() || getTodayISO(),
        description: row[5]?.trim() || 'Imported from Google Sheets',
      });
    }
    if (parsedTxns.length > 0) {
      result.transactions = parsedTxns;
      importedParts.push(`${parsedTxns.length} transaction(s)`);
    }
  }

  // Goals
  const goalRows = byTab['Goals'] ?? [];
  if (goalRows.length > 1) {
    const parsedGoals: Goal[] = [];
    for (const row of goalRows.slice(1)) {
      const name = row[1]?.trim();
      const target = Number(String(row[2] ?? '').replace(/[^0-9.-]/g, ''));
      const saved = Number(String(row[3] ?? '0').replace(/[^0-9.-]/g, ''));
      if (!name || !Number.isFinite(target) || target <= 0) continue;
      parsedGoals.push({
        id: row[0]?.trim() || createId('goal'),
        name,
        target: Math.round(target),
        saved: Math.max(0, Math.round(Number.isFinite(saved) ? saved : 0)),
        targetDate: row[4]?.trim() || getTodayISO(),
      });
    }
    if (parsedGoals.length > 0) {
      result.goals = parsedGoals;
      importedParts.push(`${parsedGoals.length} goal(s)`);
    }
  }

  // Budgets
  const budgetRows = byTab['Budgets'] ?? [];
  if (budgetRows.length > 1) {
    const parsedBudgets = createDefaultBudgets();
    let found = 0;
    for (const row of budgetRows.slice(1)) {
      const cat = row[0]?.trim() as ExpenseCategory;
      const limit = Number(String(row[1] ?? '').replace(/[^0-9.-]/g, ''));
      if (EXPENSE_CATEGORIES.includes(cat) && Number.isFinite(limit) && limit >= 0) {
        parsedBudgets[cat] = Math.round(limit);
        found += 1;
      }
    }
    if (found > 0) {
      result.budgets = parsedBudgets;
      importedParts.push(`${found} budget limit(s)`);
    }
  }

  // Progress
  const progressRows = byTab['Progress'] ?? [];
  for (const row of progressRows.slice(1)) {
    if (row[0]?.trim() === 'Completed Lessons' && row[1]?.trim()) {
      const ids = row[1]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (ids.length > 0) {
        result.completedLessons = ids;
        importedParts.push(`${ids.length} completed lesson(s)`);
      }
    }
  }

  result.summary =
    importedParts.length > 0
      ? `Imported ${importedParts.join(', ')} from "${meta.name}".`
      : `No populated FinWise rows found in "${meta.name}" yet.`;

  return result;
}
