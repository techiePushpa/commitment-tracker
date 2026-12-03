import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { clearAllData, clearToken, deleteCommitment, fetchCommitments, fetchHistory, getToken, saveCommitment, setToken, submitRecord } from '@/lib/cadence-api';
import { freshSchedule, scheduleRecord, type PlanRecord, type ScheduleRow } from '@/lib/schedule';

type Workspace = {
  rows: ScheduleRow[]; history: PlanRecord[]; signedIn: boolean; ready: boolean; busy: boolean; error: string; name: string;
  updateRow: (id: string, patch: Partial<ScheduleRow>) => void;
  persistRow: (id: string) => Promise<void>; toggleRow: (id: string) => Promise<void>;
  addRow: () => void; removeRow: (id: string) => Promise<void>;
  submit: () => Promise<PlanRecord | null>; clear: () => Promise<void>; reload: () => Promise<void>;
  refreshSession: () => void; logout: () => void;
};
const WorkspaceContext = createContext<Workspace | null>(null);
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [rows, setRows] = useState<ScheduleRow[]>(freshSchedule);
  const rowsRef = useRef(rows);
  const [history, setHistory] = useState<PlanRecord[]>([]);
  const [token, setSession] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const replace = (next: ScheduleRow[]) => { rowsRef.current = next; setRows(next); };
  const refreshSession = () => { setSession(getToken()); };
  useEffect(() => {
    const url = new URL(window.location.href);
    const incoming = url.searchParams.get('token');
    if (incoming) {
      setToken(incoming); url.searchParams.delete('token');
      window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
    }
    setSession(getToken()); setReady(true);
  }, []);
  const reload = useCallback(async () => {
    if (!token) return;
    setError('');
    try {
      const [list, records] = await Promise.all([fetchCommitments(), fetchHistory()]);
      replace(list.length ? list : freshSchedule()); setHistory(records);
    } catch { setError('Your server is unavailable. Changes cannot be saved until it reconnects.'); }
  }, [token]);
  useEffect(() => {
    if (!token) { setName(''); return; }
    try {
      const part = token.split('.')[1];
      if (part) {
        const claims = JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/'))) as Record<string, unknown>;
        setName(String(claims['name'] ?? claims['given_name'] ?? ''));
      }
    } catch { setName(''); }
    setReady(false); reload().finally(() => setReady(true));
  }, [token, reload]);
  const updateRow = (id: string, patch: Partial<ScheduleRow>) => replace(rowsRef.current.map(row => row.id === id ? { ...row, ...patch, id: row.id } : row));
  const saveRow = async (row: ScheduleRow) => {
    if (!token) return row;
    const saved = await saveCommitment(row, !row.id.startsWith('draft-'));
    replace(rowsRef.current.map(r => r.id === row.id ? saved : r));
    return saved;
  };
  const run = async <T,>(action: () => Promise<T>): Promise<T | null> => {
    if (locked.current) return null;
    locked.current = true; setBusy(true);
    try { return await action(); }
    catch (e) { toast.error(e instanceof TypeError ? "Can't reach your Cadence server. Your changes have not been saved." : e instanceof Error ? e.message : 'Unable to save. Please try again.'); return null; }
    finally { locked.current = false; setBusy(false); }
  };
  const persistRow = async (id: string) => {
    const row = rowsRef.current.find(r => r.id === id);
    if (!row || !token || (!row.name.trim() && row.id.startsWith('draft-'))) return;
    await run(() => saveRow(row));
  };
  const toggleRow = async (id: string) => {
    if (locked.current) return;
    const row = rowsRef.current.find(r => r.id === id);
    if (!row) return;
    const next = { ...row, done: !row.done }; updateRow(id, next);
    if (token) await run(() => saveRow(next));
  };
  const addRow = () => replace([...rowsRef.current, { id: `draft-${crypto.randomUUID()}`, time: '', name: '', done: false }]);
  const removeRow = async (id: string) => {
    if (token && !id.startsWith('draft-')) {
      const result = await run(async () => { await deleteCommitment(id); return true; });
      if (!result) return;
    }
    replace(rowsRef.current.filter(r => r.id !== id));
  };
  const submit = async () => run(async () => {
    if (token) {
      for (const row of [...rowsRef.current]) {
        if (row.name.trim() || !row.id.startsWith('draft-')) await saveRow(row);
      }
    }
    const record = scheduleRecord(rowsRef.current);
    if (record.total === 0) throw new Error('Add an activity before submitting your record.');
   if (token) {
  const items = rowsRef.current
    .filter(row => row.name.trim() && !row.id.startsWith('draft-'))
    .map(row => ({
      commitmentId: row.id,
      completed: row.done,
    }));

  await submitRecord({
    date: record.date,
    items,
  });
}
    setHistory(h => [...h.filter(r => r.date !== record.date), record].sort((a, b) => a.date.localeCompare(b.date)));
    toast.success(token ? "Today's record saved to your account" : "Today's trial record submitted");
    return record;
  });
  const clear = async () => {
    await run(async () => {
      if (token) await clearAllData();
      replace(freshSchedule()); setHistory([]); setError('');
      toast.success('All your data was cleared');
    });
  };
  const logout = () => { clearToken(); setSession(null); replace(freshSchedule()); setHistory([]); setError(''); };
  return <WorkspaceContext.Provider value={{ rows, history, signedIn: Boolean(token), ready, busy, error, name, updateRow, persistRow, toggleRow, addRow, removeRow, submit, clear, reload, refreshSession, logout }}>{children}</WorkspaceContext.Provider>;
}
export function useWorkspace() {
  const value = useContext(WorkspaceContext);
  if (!value) throw new Error('WorkspaceProvider is required');
  return value;
}
