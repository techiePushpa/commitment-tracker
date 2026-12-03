import type { PlanRecord, ScheduleRow } from "./schedule";

/** Your Cadence server. Set VITE_CADENCE_API_URL to change it. */
export const API_BASE: string = import.meta.env["VITE_CADENCE_API_URL"] ?? "http://localhost:8080";
export const GOOGLE_AUTH_URL = `${API_BASE}/oauth2/authorization/google`;

const TOKEN_KEY = "cadence-token";
export const getToken = () => (typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY));
export const setToken = (t: string) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export const FALLBACK_QUOTE = { text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Will Durant" };

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try { const b = await res.json(); msg = b.message ?? b.error ?? msg; } catch { /* no body */ }
    throw new Error(msg);
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

export async function fetchQuote(): Promise<{ text: string; author: string }> {
  try {
    const q = await call<Record<string, string>>("/api/quote");
    const text = q["text"] ?? q["quote"] ?? q["content"];
    return text ? { text, author: q["author"] ?? "Unknown" } : FALLBACK_QUOTE;
  } catch {
    return FALLBACK_QUOTE;
  }
}

export async function login(email: string, password: string) {
  const r = await call<{ token?: string; accessToken?: string; jwt?: string }>("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
  const t = r?.token ?? r?.accessToken ?? r?.jwt;
  if (!t) throw new Error("The server did not return a sign-in token.");
  setToken(t);
}


export async function signup(name: string, email: string, password: string) {
  const r = await call<{ token?: string; accessToken?: string; jwt?: string } | null>(
    "/api/auth/signup",
    {
      method: "POST",
      body: JSON.stringify({
        fullName: name,
        email,
        password,
      }),
    }
  );

  const t = r?.token ?? r?.accessToken ?? r?.jwt;

  if (t) setToken(t);

  return Boolean(t);
}
export type SubmitPayload = {
  date: string;
  items: {
    commitmentId: string;
    completed: boolean;
  }[];
};

export const submitRecord = (p: SubmitPayload) =>
  call<unknown>("/api/records/submit", {
    method: "POST",
    body: JSON.stringify(p),
  });

export function normalizeCommitment(r: Record<string, unknown>, index = 0): ScheduleRow {
  return { id: String(r["id"] ?? `draft-import-${index}`), time: String(r["time"] ?? r["timeSlot"] ?? ""), name: String(r["name"] ?? r["activity"] ?? ""), done: Boolean(r["done"] ?? r["completed"] ?? false) };
}
export async function fetchCommitments(): Promise<ScheduleRow[]> {
  const raw = await call<Record<string, unknown>[]>("/api/commitments");
  return (raw ?? []).map(normalizeCommitment);
}
export async function saveCommitment(row: ScheduleRow, existing: boolean): Promise<ScheduleRow> {
  const raw = await call<Record<string, unknown> | null>(existing ? `/api/commitments/${encodeURIComponent(row.id)}` : "/api/commitments", {
    method: existing ? "PUT" : "POST", body: JSON.stringify({ time: row.time, name: row.name, done: row.done }),
  });
  if (raw) return { ...row, ...normalizeCommitment({ ...row, ...raw }) };
  if (!existing) throw new Error("The server must return the new commitment with its id.");
  return row;
}
export const deleteCommitment = (id: string) => call<unknown>(`/api/commitments/${encodeURIComponent(id)}`, { method: "DELETE" });
export async function fetchHistory(): Promise<PlanRecord[]> {
  const raw = await call<Array<Record<string, unknown>>>("/api/records/history");
  return (raw ?? []).map((r) => {
    const commitments = Array.isArray(r["commitments"]) ? r["commitments"].map((c: Record<string, unknown>, i: number) => normalizeCommitment(c, i)).filter(c => c.name.trim()) : undefined;
    return {
      date: String(r["date"] ?? ""),
      completed: Number(r["completed"] ?? commitments?.filter(c => c.done).length ?? 0),
      total: Number(r["total"] ?? commitments?.length ?? 0),
      ...(commitments ? { commitments } : {}),
    };
  }).sort((a, b) => a.date.localeCompare(b.date));
}
export const clearAllData = () => call<unknown>("/api/records/clear", { method: "DELETE" });
