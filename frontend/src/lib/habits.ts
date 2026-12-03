export type Commitment = { id: string; name: string; done: boolean };
export type DayRecord = { date: string; completed: number; total: number };

export const DEFAULT_COMMITMENTS = ["Wake up at 5:00 AM", "Drink 2L Water", "1 Hour Exercise", "Deep Focus Study"];

export const makeId = () => Math.random().toString(36).slice(2, 10);

export const freshCommitments = (names: string[] = DEFAULT_COMMITMENTS): Commitment[] =>
  names.map((name) => ({ id: makeId(), name, done: false }));

export const todayKey = (d = new Date()) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");

export function percent(completed: number, total: number) {
  return total === 0 ? 0 : Math.round((completed / total) * 100);
}

export function toRecord(items: Commitment[], date = todayKey()): DayRecord {
  return { date, completed: items.filter((c) => c.done).length, total: items.length };
}

/** Replace any record for the same day, keep history sorted oldest → newest. */
export function upsertRecord(history: DayRecord[], record: DayRecord): DayRecord[] {
  return [...history.filter((r) => r.date !== record.date), record].sort((a, b) => a.date.localeCompare(b.date));
}

export function encouragement(items: Commitment[]) {
  const missed = items.filter((c) => !c.done).map((c) => c.name);
  if (items.length === 0) return { missed, message: "Add your first commitment to begin." };
  if (missed.length === 0) return { missed, message: "Every promise kept today. Protect the streak tomorrow." };
  if (missed.length === items.length) return { missed, message: "A fresh start tomorrow. Pick one and begin small." };
  return { missed, message: "Tomorrow, start with the one you missed — before anything else." };
}
