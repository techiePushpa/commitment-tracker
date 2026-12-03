import { freshCommitments, type Commitment, type DayRecord } from "./habits";

const KEY = "cadence-guest";
const SYNCED = "cadence-guest-synced";
export type GuestData = { commitments: Commitment[]; history: DayRecord[]; log: { date: string; commitments: { name: string; done: boolean }[] }[] };

export function loadGuest(): GuestData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as GuestData;
  } catch { /* corrupted */ }
  return { commitments: freshCommitments(), history: [], log: [] };
}
export const saveGuest = (d: GuestData) => localStorage.setItem(KEY, JSON.stringify(d));
export const hasGuestData = () => !!localStorage.getItem(KEY) && !localStorage.getItem(SYNCED);
export const markGuestSynced = () => localStorage.setItem(SYNCED, "1");

const userKey = "cadence-user-commitments";
export function loadUserCommitments(): Commitment[] | null {
  try { const r = localStorage.getItem(userKey); return r ? (JSON.parse(r) as Commitment[]) : null; } catch { return null; }
}
export const saveUserCommitments = (c: Commitment[]) => localStorage.setItem(userKey, JSON.stringify(c));
