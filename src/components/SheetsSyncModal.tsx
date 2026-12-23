import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FolderSearch,
  LogOut,
  Plus,
  RefreshCw,
  Upload,
  X,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import {
  createFinWiseSpreadsheet,
  findFinWiseSheets,
  getSpreadsheetMetadata,
  pullStateFromSheet,
  pushStateToSheet,
  SheetsApiError,
} from '../lib/googleSheets';
import { SheetMetadata } from '../types/finance';
import { extractSpreadsheetId } from '../utils/format';

export const GoogleSignInButton: React.FC<{
  onClick: () => void;
  disabled?: boolean;
  label?: string;
}> = ({ onClick, disabled = false, label = 'Sign in with Google' }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="gsi-material-button"
  >
    <div className="gsi-material-button-content-wrapper">
      <div className="gsi-material-button-icon">
        <svg
          version="1.1"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 48 48"
          style={{ display: 'block' }}
        >
          <path
            fill="#EA4335"
            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
          />
          <path
            fill="#4285F4"
            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
          />
          <path
            fill="#FBBC05"
            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
          />
          <path fill="none" d="M0 0h48v48H0z" />
        </svg>
      </div>
      <span>{label}</span>
    </div>
  </button>
);

export const SheetsSyncModal: React.FC = () => {
  const {
    sheetsModalOpen,
    setSheetsModalOpen,
    state,
    googleUser,
    googleToken,
    authBusy,
    selectedSheet,
    setSelectedSheet,
    signInWithGoogle,
    signOutGoogle,
    handleUnauthorizedToken,
    applySheetImport,
    markSheetSynced,
    requestConfirm,
    showToast,
  } = useFinance();

  const [searching, setSearching] = useState(false);
  const [syncing, setSyncing] = useState<'push' | 'pull' | 'create' | null>(null);
  const [matches, setMatches] = useState<SheetMetadata[]>([]);
  const [manualInput, setManualInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const runSearch = useCallback(async () => {
    if (!googleToken) return;
    setSearching(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const files = await findFinWiseSheets(googleToken);
      setMatches(files);
      if (files.length > 0 && !selectedSheet) {
        const exact = files.find(
          (f) => f.name.trim().toLowerCase() === 'finwise ai'
        );
        const chosen = exact ?? files[0];
        const meta = await getSpreadsheetMetadata(googleToken, chosen.id);
        setSelectedSheet(meta);
        setStatusMsg(`Found "${meta.name}" in your Google Drive.`);
      } else if (files.length === 0) {
        setStatusMsg(
          'No spreadsheet named "FinWise Ai" was found. Paste its URL/ID below or create a new one.'
        );
      }
    } catch (err) {
      if (err instanceof SheetsApiError && err.status === 401) {
        handleUnauthorizedToken();
        setErrorMsg('Session expired. Please sign in with Google again.');
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to search Google Drive.'
        );
      }
    } finally {
      setSearching(false);
    }
  }, [googleToken, selectedSheet, setSelectedSheet, handleUnauthorizedToken]);

  useEffect(() => {
    if (sheetsModalOpen && googleToken && matches.length === 0 && !selectedSheet) {
      void runSearch();
    }
  }, [sheetsModalOpen, googleToken, matches.length, selectedSheet, runSearch]);

  const handleSelectMatch = async (sheet: SheetMetadata) => {
    if (!googleToken) return;
    setSearching(true);
    setErrorMsg(null);
    try {
      const meta = await getSpreadsheetMetadata(googleToken, sheet.id);
      setSelectedSheet(meta);
      setStatusMsg(`Selected "${meta.name}".`);
    } catch (err) {
      if (err instanceof SheetsApiError && err.status === 401) {
        handleUnauthorizedToken();
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Could not open spreadsheet.');
      }
    } finally {
      setSearching(false);
    }
  };

  const handleManualConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!googleToken) return;
    const id = extractSpreadsheetId(manualInput);
    if (!id) {
      setErrorMsg('Please paste a valid Google Sheets URL or Spreadsheet ID.');
      return;
    }
    setSearching(true);
    setErrorMsg(null);
    try {
      const meta = await getSpreadsheetMetadata(googleToken, id);
      setSelectedSheet(meta);
      setManualInput('');
      setStatusMsg(`Connected to "${meta.name}".`);
      showToast('success', `Connected to "${meta.name}".`);
    } catch (err) {
      if (err instanceof SheetsApiError && err.status === 401) {
        handleUnauthorizedToken();
      } else {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Could not read that spreadsheet. Check sharing permissions.'
        );
      }
    } finally {
      setSearching(false);
    }
  };

  const handleCreateSheet = () => {
    if (!googleToken) return;
    requestConfirm({
      title: 'Create a new "FinWise Ai" Google Sheet?',
      description:
        'A new spreadsheet titled "FinWise Ai" with Transactions, Goals, Budgets, Planner, and Progress tabs will be created in your Google Drive.',
      confirmLabel: 'Create Sheet',
      tone: 'primary',
      onConfirm: async () => {
        setSyncing('create');
        setErrorMsg(null);
        try {
          const created = await createFinWiseSpreadsheet(googleToken);
          setSelectedSheet(created);
          setMatches((prev) => [created, ...prev]);
          setStatusMsg(`Created "${created.name}" and ready to sync.`);
          showToast('success', 'Created "FinWise Ai" spreadsheet in Google Drive.');
        } catch (err) {
          if (err instanceof SheetsApiError && err.status === 401) {
            handleUnauthorizedToken();
          } else {
            const msg =
              err instanceof Error ? err.message : 'Failed to create Google Sheet.';
            setErrorMsg(msg);
            showToast('error', msg);
          }
        } finally {
          setSyncing(null);
        }
      },
    });
  };

  const handlePushToSheet = () => {
    if (!googleToken || !selectedSheet) return;
    requestConfirm({
      title: `Update "${selectedSheet.name}"?`,
      description: `This will write ${state.transactions.length} transaction(s), ${state.goals.length} goal(s), 7 budget limits, your Pocket Money Planner split, and ${state.completedLessons.length} completed lesson(s) into the Transactions, Goals, Budgets, Planner, and Progress tabs of "${selectedSheet.name}". Existing rows in those tabs will be replaced.`,
      confirmLabel: 'Push to Sheet',
      tone: 'primary',
      onConfirm: async () => {
        setSyncing('push');
        setErrorMsg(null);
        try {
          const result = await pushStateToSheet(
            googleToken,
            selectedSheet.id,
            state
          );
          markSheetSynced(result.updatedAt);
          setSelectedSheet({ ...selectedSheet, tabNames: result.tabNames });
          setStatusMsg(
            `Synced ${result.tabCount} tabs to "${selectedSheet.name}".`
          );
          showToast('success', `Synced FinWise AI data to "${selectedSheet.name}".`);
        } catch (err) {
          if (err instanceof SheetsApiError && err.status === 401) {
            handleUnauthorizedToken();
            setErrorMsg('Session expired. Please sign in again.');
          } else {
            const msg =
              err instanceof Error ? err.message : 'Failed to sync to Google Sheet.';
            setErrorMsg(msg);
            showToast('error', msg);
          }
        } finally {
          setSyncing(null);
        }
      },
    });
  };

  const handlePullFromSheet = () => {
    if (!googleToken || !selectedSheet) return;
    requestConfirm({
      title: `Import data from "${selectedSheet.name}"?`,
      description: `This will read the Transactions, Goals, Budgets, and Progress tabs from "${selectedSheet.name}" and replace matching local sample data on this device.`,
      confirmLabel: 'Import from Sheet',
      tone: 'primary',
      onConfirm: async () => {
        setSyncing('pull');
        setErrorMsg(null);
        try {
          const imported = await pullStateFromSheet(
            googleToken,
            selectedSheet.id
          );
          if (
            imported.transactions ||
            imported.goals ||
            imported.budgets ||
            imported.completedLessons
          ) {
            applySheetImport(imported);
          }
          setStatusMsg(imported.summary);
          showToast('success', imported.summary);
        } catch (err) {
          if (err instanceof SheetsApiError && err.status === 401) {
            handleUnauthorizedToken();
            setErrorMsg('Session expired. Please sign in again.');
          } else {
            const msg =
              err instanceof Error ? err.message : 'Failed to import from Google Sheet.';
            setErrorMsg(msg);
            showToast('error', msg);
          }
        } finally {
          setSyncing(null);
        }
      },
    });
  };

  return (
    <AnimatePresence>
      {sheetsModalOpen && (
        <div
          className="fixed inset-0 z-[75] flex items-end sm:items-center justify-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sheets-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSheetsModalOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.2 }}
            className="relative w-full sm:max-w-xl glass-card-strong rounded-t-3xl sm:rounded-2xl p-6 max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-4 sm:hidden" />

            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#34D399]/15 text-[#34D399] flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="sheets-modal-title"
                    className="text-lg font-semibold text-[#F8FAFC] truncate"
                  >
                    Google Sheets Sync
                  </h2>
                  <p className="text-xs text-[#94A3B8]">
                    Connect your &ldquo;FinWise Ai&rdquo; spreadsheet · No database required
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSheetsModalOpen(false)}
                className="text-[#94A3B8] hover:text-white min-w-[44px] min-h-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-xl hover:bg-white/5"
                aria-label="Close Google Sheets sync modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!googleToken ? (
              <div className="rounded-2xl bg-white/[0.04] border border-white/[0.1] p-6 text-center space-y-4">
                <p className="text-sm text-[#CBD5E1] leading-relaxed">
                  Sign in with your Google account to locate your{' '}
                  <strong className="text-white">FinWise Ai</strong> Google Sheet in
                  Drive and read or update your sample transactions, budgets, goals,
                  planner splits, and learning progress.
                </p>
                <div className="flex justify-center">
                  <GoogleSignInButton
                    onClick={() => void signInWithGoogle()}
                    disabled={authBusy}
                    label={authBusy ? 'Signing in…' : 'Sign in with Google'}
                  />
                </div>
                <p className="text-xs text-[#94A3B8]">
                  Access stays in memory for this session only. Your local sample
                  data continues working offline even without signing in.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Connected User Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/[0.04] border border-white/[0.1] px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F8FAFC] truncate">
                      {googleUser?.displayName || 'Google Account Connected'}
                    </p>
                    <p className="text-xs text-[#94A3B8] truncate">
                      {googleUser?.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void signOutGoogle()}
                    className="min-h-[40px] px-3.5 rounded-lg text-xs font-medium text-[#CBD5E1] hover:text-white bg-white/[0.06] hover:bg-white/[0.12] flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>

                {/* Status / Error Feedback */}
                {errorMsg && (
                  <div className="flex items-start gap-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 px-3.5 py-3 text-xs text-rose-300">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p>{errorMsg}</p>
                    </div>
                  </div>
                )}
                {statusMsg && !errorMsg && (
                  <div className="flex items-start gap-2.5 rounded-xl bg-[#34D399]/10 border border-[#34D399]/25 px-3.5 py-3 text-xs text-[#A7F3D0]">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <p className="flex-1">{statusMsg}</p>
                  </div>
                )}

                {/* Active Spreadsheet Card */}
                {selectedSheet ? (
                  <div className="rounded-2xl bg-[#071426]/65 border border-[#34D399]/25 p-4 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-[#34D399] font-medium">
                          Active spreadsheet
                        </p>
                        <h3 className="text-base font-semibold text-[#F8FAFC] truncate mt-0.5">
                          {selectedSheet.name}
                        </h3>
                        {selectedSheet.tabNames && selectedSheet.tabNames.length > 0 && (
                          <p className="text-xs text-[#94A3B8] mt-1">
                            Tabs: {selectedSheet.tabNames.join(' · ')}
                          </p>
                        )}
                      </div>
                      <a
                        href={selectedSheet.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[40px] px-3 rounded-lg text-xs font-medium text-[#38BDF8] bg-[#38BDF8]/10 hover:bg-[#38BDF8]/20 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                      >
                        Open
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={handlePushToSheet}
                        disabled={syncing !== null}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#34D399] hover:bg-[#4ade80] text-[#071426] text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                      >
                        <Upload className="w-4 h-4" />
                        {syncing === 'push' ? 'Syncing…' : 'Push to Sheet'}
                      </button>
                      <button
                        type="button"
                        onClick={handlePullFromSheet}
                        disabled={syncing !== null}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.12] text-[#F8FAFC] text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                      >
                        <Download className="w-4 h-4" />
                        {syncing === 'pull' ? 'Importing…' : 'Pull from Sheet'}
                      </button>
                    </div>

                    {state.lastSheetSyncAt && (
                      <p className="text-[11px] text-[#94A3B8]">
                        Last synced:{' '}
                        {new Date(state.lastSheetSyncAt).toLocaleString('en-IN')}
                      </p>
                    )}
                  </div>
                ) : null}

                {/* Drive Search Results */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-medium text-[#94A3B8]">
                      Spreadsheets matching &ldquo;FinWise&rdquo;
                    </h4>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void runSearch()}
                        disabled={searching}
                        className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-[#38BDF8] hover:bg-[#38BDF8]/10 flex items-center gap-1.5 transition-colors"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${searching ? 'animate-spin' : ''}`}
                        />
                        {searching ? 'Searching…' : 'Refresh'}
                      </button>
                      <button
                        type="button"
                        onClick={handleCreateSheet}
                        disabled={syncing !== null}
                        className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-[#34D399] hover:bg-[#34D399]/10 flex items-center gap-1 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        New Sheet
                      </button>
                    </div>
                  </div>

                  {matches.length > 0 ? (
                    <div className="divide-y divide-white/[0.08] rounded-xl border border-white/[0.1] overflow-hidden">
                      {matches.map((item) => {
                        const active = selectedSheet?.id === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => void handleSelectMatch(item)}
                            className={`w-full min-h-[48px] px-4 py-2.5 flex items-center justify-between gap-3 text-left transition-colors ${
                              active
                                ? 'bg-[#38BDF8]/12 text-[#F8FAFC]'
                                : 'hover:bg-white/[0.05] text-[#CBD5E1]'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">
                                {item.name}
                              </p>
                              {item.modifiedTime && (
                                <p className="text-[11px] text-[#94A3B8]">
                                  Updated{' '}
                                  {new Date(item.modifiedTime).toLocaleDateString(
                                    'en-IN'
                                  )}
                                </p>
                              )}
                            </div>
                            <span className="text-xs font-medium text-[#38BDF8] shrink-0">
                              {active ? 'Selected' : 'Use'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : !searching ? (
                    <div className="rounded-xl border border-dashed border-white/[0.14] p-4 text-xs text-[#94A3B8] flex items-center gap-2.5">
                      <FolderSearch className="w-4 h-4 shrink-0 text-[#38BDF8]" />
                      <span>
                        No sheet named &ldquo;FinWise Ai&rdquo; found yet. Paste its
                        link below or click &ldquo;New Sheet&rdquo;.
                      </span>
                    </div>
                  ) : null}
                </div>

                {/* Manual URL / ID */}
                <form onSubmit={handleManualConnect} className="space-y-2">
                  <label
                    htmlFor="manual-sheet-input"
                    className="block text-xs font-medium text-[#94A3B8]"
                  >
                    Or paste Google Sheet URL / ID
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      id="manual-sheet-input"
                      type="text"
                      value={manualInput}
                      onChange={(e) => setManualInput(e.target.value)}
                      placeholder="https://docs.google.com/spreadsheets/d/..."
                      className="flex-1 min-h-[44px] px-3.5 glass-input text-xs"
                    />
                    <button
                      type="submit"
                      disabled={searching || !manualInput.trim()}
                      className="min-h-[44px] px-4 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.12] text-sm font-medium text-[#F8FAFC] whitespace-nowrap disabled:opacity-50"
                    >
                      Connect
                    </button>
                  </div>
                </form>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
