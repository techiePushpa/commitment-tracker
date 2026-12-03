import { percent, todayKey, type DayRecord } from './habits';

export type ScheduleRow = { id: string; time: string; name: string; done: boolean };
export type PlanRecord = DayRecord & { commitments?: ScheduleRow[] };
export const DEFAULT_SCHEDULE = [
  ['6:00 AM – 6:30 AM', 'Wake up & hydrate'],
  ['6:30 AM – 7:30 AM', 'Exercise & shower'],
  ['7:30 AM – 8:30 AM', 'Breakfast & daily planning'],
  ['8:30 AM – 11:30 AM', 'Deep work block 1'],
  ['11:30 AM – 12:30 PM', 'Admin & communication'],
  ['12:30 PM – 1:30 PM', 'Lunch & mental reset'],
  ['1:30 PM – 4:00 PM', 'Deep work block 2'],
  ['4:00 PM – 5:00 PM', 'Wrap-up & lighter tasks'],
  ['5:00 PM – 7:00 PM', 'Personal time & hobbies'],
  ['7:00 PM – 8:00 PM', 'Dinner'],
  ["8:00 PM – 9:00 PM", "Tomorrow's prep & reflection"],
  ['9:00 PM – 10:00 PM', 'Wind down'],
  ['10:00 PM – 6:00 AM', 'Sleep'],
] as const;
export const freshSchedule = (): ScheduleRow[] => [
  ...DEFAULT_SCHEDULE.map(([time, name], i) => ({ id: `draft-default-${i}`, time, name, done: false })),
  ...Array.from({ length: 3 }, (_, i) => ({ id: `draft-custom-${i}`, time: '', name: '', done: false })),
];
export const activeRows = (rows: ScheduleRow[]) => rows.filter(row => row.name.trim().length > 0);
export function scheduleRecord(rows: ScheduleRow[], date = todayKey()): PlanRecord {
  const commitments = activeRows(rows).map(row => ({ ...row }));
  return { date, commitments, completed: commitments.filter(row => row.done).length, total: commitments.length };
}
export function startMinute(time: string): number {
  const m = time.match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/i);
  if (!m) return Infinity;
  let hour = Number(m[1]);
  const period = m[3]?.toUpperCase();
  if (period) hour = hour % 12 + (period === 'PM' ? 12 : 0);
  return hour * 60 + Number(m[2] ?? 0);
}
export function timeline(rows: ScheduleRow[]) {
  const active = activeRows(rows).sort((a, b) => startMinute(a.time) - startMinute(b.time));
  let completed = 0;
  return active.map((row, index) => {
    if (row.done) completed++;
    return { ...row, label: row.time.split(/[–—]/)[0]?.trim() || `Block ${index + 1}`, score: percent(completed, active.length) };
  });
}
export function shiftDate(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + days);
  return todayKey(d);
}
export function streak(history: PlanRecord[], today = todayKey()): number {
  const kept = new Set(history.filter(r => r.total > 0 && r.completed === r.total).map(r => r.date));
  let date = kept.has(today) ? today : shiftDate(today, -1);
  let count = 0;
  while (kept.has(date)) { count++; date = shiftDate(date, -1); }
  return count;
}
export function weekDates(today = todayKey()): string[] {
  const d = new Date(`${today}T12:00:00`);
  const monday = shiftDate(today, -((d.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => shiftDate(monday, i));
}
export const greeting = (hour: number) => hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
export function trendRecords(history: PlanRecord[], range: '7D' | '30D' | 'ALL', today = todayKey()) {
  const cutoff = range === 'ALL' ? '' : shiftDate(today, range === '7D' ? -6 : -29);
  return history.filter(r => r.date >= cutoff && r.date <= today).sort((a, b) => a.date.localeCompare(b.date));
}
