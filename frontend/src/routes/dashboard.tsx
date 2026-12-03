import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowRight, Flame, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { QuoteStrip, Reveal } from '@/components/cadence/site';
import { useWorkspace } from '@/components/cadence/workspace';
import { WorkspaceFooter, WorkspaceShell } from '@/components/cadence/workspace-shell';
import { ProgressGraph } from '@/components/cadence/progress';
import { activeRows, greeting, shiftDate, streak, weekDates } from '@/lib/schedule';
import { todayKey } from '@/lib/habits';

export const Route = createFileRoute('/dashboard')({
  head: () => ({ meta: [
    { title: 'Your daily workspace — Cadence' }, { name: 'description', content: 'Your daily plan, commitment streak, yesterday’s focus, and progress in one calm workspace.' },
    { property: 'og:title', content: 'Your daily workspace — Cadence' }, { property: 'og:description', content: 'Your daily plan, commitment streak, yesterday’s focus, and progress in one calm workspace.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }, { name: 'robots', content: 'noindex' },
  ] }), component: Dashboard,
});
function Dashboard() {
  const { rows, history, name } = useWorkspace();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); const timer = window.setInterval(() => setNow(new Date()), 60000); return () => window.clearInterval(timer); }, []);
  const today = now ? todayKey(now) : todayKey();
  const yesterday = history.find(r => r.date === shiftDate(today, -1));
  const missed = yesterday?.commitments?.filter(r => !r.done) ?? [];
  const todayRecord = history.find(r => r.date === today);
  const count = streak(history, today);
  return <WorkspaceShell>
    <main className="mx-auto max-w-6xl px-5 pt-10 sm:pt-14">
      <Reveal><div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-muted-foreground"><Sun className="size-3.5 text-primary" />{now?.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()}</div>
      <h1 className="mt-4 font-display text-4xl leading-tight sm:text-6xl">{now ? greeting(now.getHours()) : 'Welcome'}{name ? `, ${name}` : ''}.<br /><em className="text-primary">Make room for a better day.</em></h1></Reveal>
    </main>
    <QuoteStrip />
    <main className="mx-auto max-w-6xl px-5 pt-9">
      <div className="grid gap-8 border-b border-border pb-9 md:grid-cols-[1.4fr_1fr] md:gap-14">
        <Reveal><p className="section-label">Today is yours</p><h2 className="mt-3 font-display text-3xl sm:text-4xl">A plan, not a <em>pressure.</em></h2><p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{activeRows(rows).length} activities. A little intention. Start where you are, and keep one promise at a time.</p><Button asChild size="lg" className="mt-6 h-12 px-6 shadow-lift"><Link to="/todays-plan">Open Today&apos;s Plan <ArrowRight /></Link></Button><p className="mt-3 font-mono text-[10px] text-muted-foreground">{todayRecord ? `${todayRecord.completed} OF ${todayRecord.total} PROMISES KEPT TODAY` : 'A FRESH PAGE FOR TODAY'}</p></Reveal>
        <Reveal delay={0.1} className="border-t border-border pt-6 md:border-l md:border-t-0 md:pl-10 md:pt-0"><div className="flex items-center gap-2 text-primary"><Flame className="size-4" /><p className="section-label">Current Streak</p></div><p className="mt-3"><span className="font-display text-6xl">{count}</span><span className="ml-3 text-sm text-muted-foreground">{count === 1 ? 'day' : 'days'}</span></p><div className="mt-5 flex max-w-xs justify-between gap-3">{weekDates(today).map((date, i) => {
          const record = history.find(r => r.date === date), full = Boolean(record && record.total > 0 && record.completed === record.total);
          return <div key={date} title={`${date}: ${record ? `${record.completed}/${record.total} kept` : 'No record'}`} className="flex flex-col items-center gap-2"><span className={`size-3 rounded-full ${full ? 'bg-primary' : record ? 'bg-terracotta/50' : 'bg-muted'} ${date === today ? 'ring-1 ring-ring ring-offset-4 ring-offset-background' : ''}`} /><span className="font-mono text-[10px] text-muted-foreground">{['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}</span></div>;
        })}</div><p className="mt-4 text-xs text-muted-foreground">Consecutive days with every promise kept.</p></Reveal>
      </div>
      <Reveal className="my-8 border-l-2 border-terracotta bg-card/60 py-5 pl-5 pr-4"><p className="section-label text-terracotta">Yesterday&apos;s Focus Nudge</p><h2 className="mt-2 font-display text-2xl italic">{missed[0] ? `Make a little room for ${missed[0].name.toLowerCase()}.` : yesterday ? (yesterday.completed === yesterday.total ? 'Yesterday’s promises, beautifully kept.' : 'Give the unfinished a fresh start.') : 'Yesterday is a closed chapter.'}</h2><p className="mt-2 text-sm text-muted-foreground">{missed[0] ? `${missed[0].time || 'An unfinished activity'} — one gentle priority for today.` : yesterday ? 'Carry what worked into today. Adjust what didn’t.' : 'Your next record will help shape tomorrow’s focus.'}</p></Reveal>
      <ProgressGraph history={history} />
    </main>
    <WorkspaceFooter />
  </WorkspaceShell>;
}
