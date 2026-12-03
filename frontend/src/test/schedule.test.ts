import { describe, expect, it } from 'vitest';
import { activeRows, DEFAULT_SCHEDULE, freshSchedule, greeting, scheduleRecord, timeline, trendRecords, weekDates } from '@/lib/schedule';

describe('time-blocked plan rules', () => {
  it('loads 13 exact default blocks followed by 3 empty custom rows', () => {
    const rows = freshSchedule();
    expect(rows).toHaveLength(16);
    expect(rows.slice(0, 13).map(r => [r.time, r.name])).toEqual(DEFAULT_SCHEDULE);
    expect(rows.slice(13).map(r => [r.time, r.name, r.done])).toEqual([['', '', false], ['', '', false], ['', '', false]]);
    expect(rows[0]).toMatchObject({ time: '6:00 AM – 6:30 AM', name: 'Wake up & hydrate' });
    expect(rows[12]).toMatchObject({ time: '10:00 PM – 6:00 AM', name: 'Sleep' });
  });
  it('does not count the three blank rows in the completion denominator', () => {
    const rows = freshSchedule().map(r => ({ ...r, done: true }));
    expect(scheduleRecord(rows, '2026-12-01')).toMatchObject({ completed: 13, total: 13 });
    expect(timeline(rows).at(-1)?.score).toBe(100);
  });
  it('counts a filled custom activity and ignores whitespace-only activities', () => {
    const rows = freshSchedule();
    rows.push({ id: 'water', time: '', name: 'Drink 2L Water', done: true }, { id: 'blank', time: '4 PM', name: '  ', done: true });
    expect(activeRows(rows)).toHaveLength(14);
    expect(scheduleRecord(rows)).toMatchObject({ completed: 1, total: 14 });
  });
  it('plots blocks chronologically and keeps the cumulative line flat for missed blocks', () => {
    const data = timeline([{ id: '2', time: '1:30 PM', name: 'Lunch', done: false }, { id: '3', time: '10:00 PM', name: 'Sleep', done: true }, { id: '1', time: '6:00 AM', name: 'Wake', done: true }]);
    expect(data.map(r => r.name)).toEqual(['Wake', 'Lunch', 'Sleep']);
    expect(data.map(r => r.score)).toEqual([33, 33, 67]);
  });
  it('stores a snapshot that does not change when the current plan changes', () => {
    const rows = freshSchedule(), record = scheduleRecord(rows);
    if (rows[0]) rows[0].name = 'Changed';
    expect(record.commitments?.[0]?.name).toBe('Wake up & hydrate');
  });
  it('provides seven Monday-to-Sunday dates', () => {
    expect(weekDates('2026-12-01')).toEqual(['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
  });
  it('switches the greeting with the time of day', () => {
    expect(greeting(9)).toBe('Good morning'); expect(greeting(14)).toBe('Good afternoon'); expect(greeting(20)).toBe('Good evening');
  });
  it('filters the 7D and 30D trend windows inclusively', () => {
    const history = ['2026-10-01', '2026-11-01', '2026-11-02', '2026-11-24', '2026-11-25', '2026-12-01'].map(date => ({ date, completed: 1, total: 2 }));
    expect(trendRecords(history, '7D', '2026-12-01').map(r => r.date)).toEqual(['2026-11-25', '2026-12-01']);
    expect(trendRecords(history, '30D', '2026-12-01')).toHaveLength(4);
    expect(trendRecords(history, 'ALL', '2026-12-01')).toHaveLength(6);
  });
});
