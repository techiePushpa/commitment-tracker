import { AnimatePresence, motion } from "framer-motion";
import { Check, Plus, Sparkles, Trash2 } from "lucide-react";
import { useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { encouragement, percent, type Commitment, type DayRecord } from "@/lib/habits";

export function CommitmentTable({ items, onToggle, onAdd, onDelete }: {
  items: Commitment[];
  onToggle: (id: string) => void;
  onAdd: (name: string) => void;
  onDelete?: (id: string) => void;
}) {
  const [name, setName] = useState("");
  const done = items.filter((i) => i.done).length;
  const pct = percent(done, items.length);
  return (
    <div className="rounded-2xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h2 className="font-display text-2xl">Today&apos;s commitments</h2>
        <span className="font-mono text-xs text-muted-foreground">{done}/{items.length} · {pct}%</span>
      </div>
      <div className="h-1 bg-muted" role="progressbar" aria-label="Today's progress" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <motion.div className="h-full bg-primary" animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
      </div>
      <table className="w-full text-sm">
        <thead><tr className="text-left font-mono text-[10px] uppercase tracking-wider text-muted-foreground"><th className="px-5 py-3 font-medium">Done</th><th className="py-3 font-medium">Commitment</th>{onDelete && <th className="sr-only">Remove</th>}</tr></thead>
        <tbody>
          <AnimatePresence initial={false}>
            {items.map((c) => (
              <motion.tr key={c.id} layout initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }} className="border-t border-border">
                <td className="w-16 px-5 py-3">
                  <button type="button" role="checkbox" aria-checked={c.done} aria-label={c.name} onClick={() => onToggle(c.id)}
                    className={`grid size-6 place-items-center rounded-md border transition-all duration-300 active:scale-90 ${c.done ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"}`}>
                    <motion.span initial={false} animate={{ scale: c.done ? 1 : 0 }} transition={{ type: "spring", stiffness: 500, damping: 22 }}><Check className="size-3.5" strokeWidth={3} /></motion.span>
                  </button>
                </td>
                <td className={`py-3 transition-colors ${c.done ? "text-muted-foreground line-through" : ""}`}>{c.name}</td>
                {onDelete && <td className="w-12 pr-4 text-right"><button type="button" aria-label={`Remove ${c.name}`} onClick={() => onDelete(c.id)} className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-terracotta"><Trash2 className="size-4" /></button></td>}
              </motion.tr>
            ))}
          </AnimatePresence>
        </tbody>
      </table>
      <form className="flex gap-2 border-t border-border p-4" onSubmit={(e) => { e.preventDefault(); const n = name.trim(); if (n) { onAdd(n); setName(""); } }}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Add a commitment…" aria-label="New commitment" maxLength={80}
          className="min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm outline-hidden focus:border-primary" />
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium transition-colors hover:border-primary hover:text-primary"><Plus className="size-4" /> Add</button>
      </form>
    </div>
  );
}

export function ProgressChart({ history }: { history: DayRecord[] }) {
  const data = history.slice(-14).map((r) => ({ day: r.date.slice(5), score: percent(r.completed, r.total) }));
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="section-label">Consistency</p>
      <h2 className="mt-1 font-display text-2xl">Your progress</h2>
      {data.length === 0 ? (
        <p className="mt-8 pb-8 text-sm text-muted-foreground">Submit today&apos;s record to see your first point on the chart.</p>
      ) : (
        <div className="mt-4 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ left: -20, right: 8, top: 8 }}>
              <defs><linearGradient id="cad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} /><stop offset="100%" stopColor="var(--primary)" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} formatter={(v) => [`${v}%`, "Kept"]} />
              <Area type="monotone" dataKey="score" stroke="var(--primary)" strokeWidth={2} fill="url(#cad)" animationDuration={1200} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function EncouragementCard({ items }: { items: Commitment[] }) {
  const { missed, message } = encouragement(items);
  return (
    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="rounded-2xl border border-border bg-card p-5">
      <p className="section-label flex items-center gap-2"><Sparkles className="size-3.5" /> For tomorrow</p>
      <p className="mt-2 font-display text-xl italic">{message}</p>
      {missed.length > 0 && (
        <ul className="mt-4 space-y-1.5 text-sm">
          {missed.map((m) => <li key={m} className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-terracotta" />{m}</li>)}
        </ul>
      )}
    </motion.div>
  );
}
