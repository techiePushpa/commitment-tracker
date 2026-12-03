import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, Check, Loader2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useWorkspace } from '@/components/cadence/workspace';
import { WorkspaceFooter, WorkspaceShell } from '@/components/cadence/workspace-shell';
import { ScheduleTable } from '@/components/cadence/schedule-table';
import { ProgressGraph, TomorrowReminder } from '@/components/cadence/progress';
import { activeRows, type PlanRecord } from '@/lib/schedule';
import { todayKey } from '@/lib/habits';

export const Route = createFileRoute('/todays-plan')({
  head: () => ({ meta: [
    { title: 'Today’s Plan — Cadence' }, { name: 'description', content: 'Shape your time-blocked daily plan, keep your promises, and reflect on your timeline.' },
    { property: 'og:title', content: 'Today’s Plan — Cadence' }, { property: 'og:description', content: 'Shape your time-blocked daily plan, keep your promises, and reflect on your timeline.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }, { name: 'robots', content: 'noindex' },
  ] }), component: TodaysPlan,
});
function TodaysPlan() {
  const { rows, history, busy, submit } = useWorkspace();
  const [submitted, setSubmitted] = useState<PlanRecord | null>(null);
  const graph = useRef<HTMLDivElement>(null);
  const record = submitted ?? history.find(r => r.date === todayKey());
  return <WorkspaceShell>
    <main className="mx-auto max-w-6xl px-5 pt-8 sm:pt-12">
      <Button asChild variant="ghost" size="sm" className="-ml-3 text-muted-foreground"><Link to="/dashboard"><ArrowLeft />Your workspace</Link></Button>
      <div className="mb-8 mt-6 flex flex-wrap items-end justify-between gap-4"><div><p className="section-label">One day. One intention at a time.</p><h1 className="mt-3 font-display text-5xl sm:text-6xl">Today&apos;s <em className="text-primary">plan.</em></h1></div><span className="font-mono text-[11px] text-muted-foreground">{activeRows(rows).length} ACTIVE BLOCKS</span></div>
      <ScheduleTable />
      <div className="mt-6 flex justify-end"><Button disabled={busy || !activeRows(rows).length} size="lg" className="h-auto min-h-12 w-full whitespace-normal py-3 shadow-lift sm:w-auto" onClick={async () => {
        const result = await submit();
        if (result) { setSubmitted(result); window.setTimeout(() => graph.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' }), 100); }
      }}>{busy ? <Loader2 className="animate-spin" /> : <Check />} {busy ? 'Saving your day…' : 'Submit Final Record for Today'}</Button></div>
      {record && <div ref={graph} className="mt-12 grid scroll-mt-24 items-start gap-6 lg:grid-cols-[1.65fr_1fr]"><ProgressGraph key={`${record.date}-${record.completed}-${record.total}`} record={record} history={history} initialView="timeline" /><TomorrowReminder rows={record.commitments ?? []} /></div>}
    </main>
    <WorkspaceFooter />
  </WorkspaceShell>;
}
