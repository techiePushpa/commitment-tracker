import { AnimatePresence, motion } from 'framer-motion';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useWorkspace } from './workspace';
import { activeRows } from '@/lib/schedule';
import { percent } from '@/lib/habits';

export function ScheduleTable() {
  const { rows, busy, updateRow, persistRow, toggleRow, addRow, removeRow } = useWorkspace();
  const inputs = useRef(new Map<string, HTMLInputElement>());
  const active = activeRows(rows), done = active.filter(r => r.done).length, score = percent(done, active.length);
  return <section aria-label="Editable daily schedule" className="overflow-hidden rounded-lg border border-border bg-card">
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-7"><div><p className="section-label">Your daily rhythm</p><h2 className="mt-1 font-display text-2xl">Time for what <em>matters.</em></h2></div><p className="font-mono text-xs text-muted-foreground" aria-live="polite">{done} / {active.length} kept · {score}%</p></div>
    <div role="progressbar" aria-label="Daily completion" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100} className="h-1 bg-muted"><motion.div className="h-full bg-primary" animate={{ width: `${score}%` }} transition={{ duration: 0.5 }} /></div>
    <div className="schedule-head grid grid-cols-[1fr_1.6fr_3rem_5rem] gap-3 border-b border-border bg-muted/30 px-5 py-3 font-mono text-[10px] text-muted-foreground sm:px-7"><span>TIME</span><span>ACTIVITY</span><span>DONE</span><span className="text-right">ACTIONS</span></div>
    <div><AnimatePresence initial={false}>{rows.map((row, i) => <motion.div key={row.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 12 }} transition={{ duration: 0.25 }} className={`schedule-row grid grid-cols-[1fr_1.6fr_3rem_5rem] items-center gap-3 border-b border-border px-5 py-3 sm:px-7 ${row.done ? 'bg-secondary/20' : ''}`}>
      <input aria-label={`Time for row ${i + 1}`} disabled={busy} value={row.time} placeholder="Add custom time…" onChange={e => updateRow(row.id, { time: e.target.value })} onBlur={() => persistRow(row.id)} className="schedule-time min-w-0 rounded-md border border-transparent bg-transparent px-2 py-2 font-mono text-[11px] text-muted-foreground outline-hidden transition-colors hover:border-border focus:border-primary focus:bg-background disabled:opacity-70" />
      <input ref={el => { if (el) inputs.current.set(row.id, el); else inputs.current.delete(row.id); }} aria-label={`Activity for row ${i + 1}`} disabled={busy} value={row.name} placeholder="Add personal goal, e.g., Drink 2L Water…" onChange={e => updateRow(row.id, { name: e.target.value })} onBlur={() => persistRow(row.id)} className={`schedule-activity min-w-0 rounded-md border border-transparent bg-transparent px-2 py-2 text-sm outline-hidden transition-colors hover:border-border focus:border-primary focus:bg-background disabled:opacity-70 ${row.done ? 'text-muted-foreground line-through' : ''}`} />
      <div className="schedule-check flex justify-center"><Checkbox className="size-5 transition-transform active:scale-90" aria-label={`Complete ${row.name || `custom slot ${i + 1}`}`} checked={row.done} disabled={busy || !row.name.trim()} onCheckedChange={() => toggleRow(row.id)} /></div>
      <div className="schedule-actions flex justify-end gap-1"><Button variant="ghost" size="icon" title="Edit activity" aria-label={`Edit row ${i + 1}`} disabled={busy} onClick={() => inputs.current.get(row.id)?.focus()}><Pencil /></Button><Button variant="ghost" size="icon" title="Delete row" aria-label={`Delete row ${i + 1}`} disabled={busy} className="text-muted-foreground hover:text-terracotta" onClick={() => removeRow(row.id)}><Trash2 /></Button></div>
    </motion.div>)}</AnimatePresence></div>
    <div className="px-5 py-4 sm:px-7"><Button variant="outline" disabled={busy} onClick={addRow}><Plus />Add Row</Button></div>
  </section>;
}
