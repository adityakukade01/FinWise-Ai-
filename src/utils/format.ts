export const formatINR = (amount: number, decimals = 0): string => {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
};

export const formatIndianNumber = (value: number, decimals = 0): string => {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
};

export const getTodayISO = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getCurrentMonthPrefix = (): string => getTodayISO().slice(0, 7);

export const offsetDaysISO = (daysOffset: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const offsetMonthsISO = (monthsOffset: number): string => {
  const d = new Date();
  d.setMonth(d.getMonth() + monthsOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const formatDisplayDate = (isoDate: string): string => {
  if (!isoDate) return '—';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatShortDate = (isoDate: string): string => {
  if (!isoDate) return '—';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
};

export const daysUntil = (isoDate: string): number => {
  const today = new Date(`${getTodayISO()}T00:00:00`).getTime();
  const target = new Date(`${isoDate}T00:00:00`).getTime();
  if (Number.isNaN(target)) return 0;
  return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
};

export const createId = (prefix: string): string =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

/**
 * Exact SIP formula:
 * Monthly rate r = yearlyPercent / 100 / 12, months n = years * 12
 * If r === 0: value = P * n
 * Else: value = P * (((1 + r)^n - 1) / r) * (1 + r)
 */
export const calculateSIP = (
  monthlyAmount: number,
  years: number,
  yearlyReturnPercent: number
): {
  invested: number;
  finalValue: number;
  returns: number;
} => {
  const P = Math.max(0, Number.isFinite(monthlyAmount) ? monthlyAmount : 0);
  const safeYears = Math.max(0, Number.isFinite(years) ? years : 0);
  const n = Math.round(safeYears * 12);
  const r = (Number.isFinite(yearlyReturnPercent) ? yearlyReturnPercent : 0) / 100 / 12;

  const invested = P * n;
  if (n === 0 || P === 0) {
    return { invested: 0, finalValue: 0, returns: 0 };
  }

  const finalValue =
    Math.abs(r) < 1e-10
      ? P * n
      : P * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);

  const roundedFinal = Math.round(finalValue);
  const roundedInvested = Math.round(invested);
  return {
    invested: roundedInvested,
    finalValue: roundedFinal,
    returns: Math.max(0, roundedFinal - roundedInvested),
  };
};

export const buildSIPTimeline = (
  monthlyAmount: number,
  years: number,
  yearlyReturnPercent: number
) => {
  const safeYears = Math.max(1, Math.min(40, Math.round(years)));
  const points: Array<{
    year: number;
    label: string;
    invested: number;
    value: number;
    growth: number;
  }> = [];

  for (let y = 1; y <= safeYears; y += 1) {
    const res = calculateSIP(monthlyAmount, y, yearlyReturnPercent);
    points.push({
      year: y,
      label: `Yr ${y}`,
      invested: res.invested,
      value: res.finalValue,
      growth: res.returns,
    });
  }
  return points;
};

/** Safe localStorage wrapper that never throws even in restricted iframes / private browsing */
export const safeStorage = {
  getItem(key: string): string | null {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return null;
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string): boolean {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return false;
      window.localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  },
  removeItem(key: string): void {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      window.localStorage.removeItem(key);
    } catch {
      // ignore storage errors
    }
  },
};

export const downloadCSV = (filename: string, rows: string[][]): void => {
  const escaped = rows.map((row) =>
    row
      .map((cell) => {
        const str = String(cell ?? '');
        if (/[",\n]/.test(str)) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      })
      .join(',')
  );
  const blob = new Blob([escaped.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const extractSpreadsheetId = (input: string): string | null => {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlMatch && urlMatch[1]) return urlMatch[1];
  if (/^[a-zA-Z0-9-_]{20,}$/.test(trimmed)) return trimmed;
  return null;
};
