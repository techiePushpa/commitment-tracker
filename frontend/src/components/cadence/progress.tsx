import { useId, useState } from 'react';
import { motion } from 'framer-motion';
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { percent, todayKey } from '@/lib/habits';
import { activeRows, timeline, trendRecords, type PlanRecord, type ScheduleRow } from '@/lib/schedule';

type Point = { label: string; score: number; time?: string; name?: string; done?: boolean };
function PointDetail({ point }: { point: Point }) {
  return <div className="rounded-md border border-border bg-card px-4 py-3 text-xs shadow-card">
    <p className="font-mono text-muted-foreground">{point.time || point.label}</p>
    {point.name && <p className="mt-1 max-w-64 font-medium">{point.name}</p>}
    <div className="mt-2 flex items-center justify-between gap-5">
      <span className={point.done === false ? 'text-terracotta' : 'text-primary'}>{point.done === undefined ? 'Daily completion' : point.done ? 'Completed' : 'Missed'}</span>
      <span className="font-mono">{point.score}%{point.done !== undefined ? ' cumulative' : ''}</span>
    </div>
  </div>;
}
function ChartTooltip({ active, payload }: { active?: boolean; payload?: { payload?: Point }[] }) {
  const point = payload?.[0]?.payload;
  return active && point ? <PointDetail point={point} /> : null;
}
export function ProgressGraph({ history, record, initialView = 'trend' }: { history: PlanRecord[]; record?: PlanRecord; initialView?: 'timeline' | 'trend' }) {
  const [view, setView] = useState(initialView);
  const [range, setRange] = useState<'7D' | '30D' | 'ALL'>('7D');
  const [selected, setSelected] = useState<Point | null>(null);
  const id = useId().replace(/:/g, '');
  const todays = record ?? history.find(r => r.date === todayKey());
  const data: Point[] = view === 'timeline' ? timeline(todays?.commitments ?? []) : trendRecords(history, range).map(r => ({ label: r.date.slice(5), score: percent(r.completed, r.total) }));
  const latest = data.at(-1)?.score;
  function ChartDot({ cx, cy, payload }: { cx?: number; cy?: number; payload?: Point }) {
    if (cx === undefined || cy === undefined || !payload) return <g />;
    return <g role="button" tabIndex={0} aria-label={`${payload.name ?? payload.label}: ${payload.score}%${payload.done === undefined ? '' : payload.done ? ', Completed' : ', Missed'}`} onClick={() => setSelected(payload)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelected(payload); } }} className="cursor-pointer outline-hidden">
      <circle cx={cx} cy={cy} r={14} fill="transparent" />
      <circle cx={cx} cy={cy} r={4.5} stroke={payload.done === false ? 'var(--terracotta)' : 'var(--primary)'} strokeWidth={2} fill={payload.done === false ? 'var(--card)' : 'var(--primary)'} />
    </g>;
  }
  return <motion.section aria-label="Progress graph" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="min-w-0 rounded-lg border border-border bg-card p-5 sm:p-7">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="section-label">Your commitment, over time</p><h2 className="mt-2 font-display text-3xl">A little more <em>consistent.</em></h2></div>
      {latest !== undefined && <div className="text-right"><span className="font-display text-4xl text-primary">{latest}%</span><p className="mt-1 font-mono text-[10px] text-muted-foreground">{view === 'timeline' ? 'TODAY' : 'LATEST RECORD'}</p></div>}
    </div>
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
      <div className="inline-flex rounded-md bg-muted p-1" role="group" aria-label="Graph view">
        <Button variant={view === 'timeline' ? 'outline' : 'ghost'} size="sm" aria-pressed={view === 'timeline'} onClick={() => { setView('timeline'); setSelected(null); }}>Today&apos;s Timeline</Button>
        <Button variant={view === 'trend' ? 'outline' : 'ghost'} size="sm" aria-pressed={view === 'trend'} onClick={() => { setView('trend'); setSelected(null); }}>Multi-Day Trend</Button>
      </div>
      {view === 'trend' && <div className="flex gap-1" role="group" aria-label="Trend range">{(['7D', '30D', 'ALL'] as const).map(r => <Button key={r} size="sm" variant={range === r ? 'secondary' : 'ghost'} aria-pressed={range === r} onClick={() => { setRange(r); setSelected(null); }}>{r}</Button>)}</div>}
    </div>
    {data.length ? <>
      <div className="mt-6 h-64 w-full sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ left: -16, right: 20, top: 20, bottom: 5 }}>
            <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--primary)" stopOpacity={0.12} /><stop offset="100%" stopColor="var(--primary)" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 5" />
            <XAxis dataKey="label" axisLine={false} tickLine={false} minTickGap={40} tick={{ fill: 'var(--muted-foreground)', fontSize: 10, fontFamily: 'var(--font-mono)' }} dy={8} />
            <YAxis domain={[0, 100]} ticks={[0, 50, 100]} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} tick={{ fill: 'var(--muted-foreground)', fontSize: 10, fontFamily: 'var(--font-mono)' }} />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--border)', strokeDasharray: '3 5' }} />
            {view === 'trend' && <ReferenceLine y={80} stroke="var(--muted-foreground)" strokeDasharray="2 5" label={{ value: '80% TARGET', position: 'insideTopRight', fill: 'var(--muted-foreground)', fontSize: 9 }} />}
            <Area type="monotone" dataKey="score" stroke="var(--primary)" strokeWidth={2.5} fill={`url(#${id})`} dot={<ChartDot />} activeDot={false} animationDuration={900} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      {view === 'timeline' && <div className="mt-4 flex flex-wrap gap-5 text-xs text-muted-foreground"><span className="flex items-center gap-2"><span className="size-2 rounded-full bg-primary" />Completed</span><span className="flex items-center gap-2"><span className="size-2 rounded-full border-2 border-terracotta" />Missed</span></div>}
      {selected && <div className="mt-4" aria-live="polite"><PointDetail point={selected} /></div>}
    </> : <div className="flex min-h-60 flex-col justify-center text-center"><p className="font-display text-2xl">Every day starts with a first point.</p><p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">{view === 'timeline' ? 'Submit today’s plan to see your timeline.' : 'No records in this period yet.'}</p></div>}
  </motion.section>;
}
export function TomorrowReminder({ rows }: { rows: ScheduleRow[] }) {
  const active = activeRows(rows), missed = active.filter(r => !r.done);
  return <aside className="rounded-lg border border-border bg-card p-5 sm:p-7">
    <p className="section-label flex items-center gap-2"><Sparkles className="size-4" /> For tomorrow</p>
    <h2 className="mt-3 font-display text-3xl italic">{missed.length ? 'Begin again, gently.' : 'Every promise kept.'}</h2>
    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{missed.length ? 'Choose one missed activity to protect tomorrow. Progress is a practice, not a verdict.' : 'Carry this rhythm into tomorrow. Leave room to rest, too.'}</p>
    {missed.length > 0 && <><h3 className="mt-6 text-sm font-medium">Missed activities</h3><ul className="mt-3 space-y-3">{missed.map(r => <li key={r.id} className="flex gap-3 text-sm"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-terracotta" /><div>{r.name}<p className="mt-1 font-mono text-[10px] text-muted-foreground">{r.time}</p></div></li>)}</ul></>}
  </aside>;
}
