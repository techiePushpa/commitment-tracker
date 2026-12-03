import { animate, motion, useInView, useMotionValue, useTransform } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const initialTasks = [
  { id: "wake", time: "6 AM", label: "Wake · water · stretch", tag: "MORNING", done: true },
  { id: "journal", time: "7 AM", label: "Journal for 10 minutes", tag: "MIND", done: true },
  { id: "work", time: "9 AM", label: "Deep work block", tag: "FOCUS", done: false },
  { id: "walk", time: "12 PM", label: "Walk without your phone", tag: "MOVE", done: false },
  { id: "read", time: "9 PM", label: "Read & wind down", tag: "EVENING", done: false },
];

export function PlannerCard() {
  const [tasks, setTasks] = useState(initialTasks);
  const complete = tasks.filter((task) => task.done).length;
  const progress = Math.round((complete / tasks.length) * 100);

  return (
    <div className="w-[min(92vw,420px)] rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6">
      <div className="flex items-baseline justify-between border-b border-border pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-sage-deep">Daily commitment</p>
          <h3 className="mt-1 font-display text-2xl">Today&apos;s plan</h3>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">MON, NOV 30</span>
      </div>

      <div className="mt-4 space-y-2.5" aria-label="Today's routines">
        {tasks.map((task) => (
          <button
            key={task.id}
            type="button"
            aria-pressed={task.done}
            onClick={() =>
              setTasks((current) =>
                current.map((item) => (item.id === task.id ? { ...item, done: !item.done } : item)),
              )
            }
            className={`group/task flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition-[background-color,border-color,transform] duration-300 hover:-translate-y-0.5 ${
              task.done ? "border-sage-deep/25 bg-secondary/65" : "border-border bg-card hover:bg-muted/60"
            }`}
          >
            <span
              aria-hidden
              className={`grid size-5 shrink-0 place-items-center rounded-md border transition-colors ${
                task.done ? "border-sage-deep bg-sage-deep text-primary-foreground" : "border-muted-foreground/40 bg-card"
              }`}
            >
              <motion.span initial={false} animate={{ scale: task.done ? 1 : 0, opacity: task.done ? 1 : 0 }}>
                <Check className="size-3.5" strokeWidth={2.5} />
              </motion.span>
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block truncate text-sm font-medium ${task.done ? "text-sage-deep" : "text-foreground"}`}>
                {task.label}
              </span>
              <span className="mt-0.5 block font-mono text-[10px] text-muted-foreground">{task.time}</span>
            </span>
            <span className="hidden font-mono text-[9px] tracking-wider text-muted-foreground min-[380px]:block">{task.tag}</span>
          </button>
        ))}
      </div>

      <div className="mt-5 rounded-xl bg-muted/80 p-4">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span>{complete} of {tasks.length} promises kept</span>
          <span aria-live="polite" className="font-mono text-sage-deep">{progress}%</span>
        </div>
        <div
          className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-border"
          role="progressbar"
          aria-label="Daily commitment progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <motion.div
            className="h-full rounded-full bg-sage-deep"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ type: "spring", stiffness: 160, damping: 24 }}
          />
        </div>
        <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
          <Sparkles className="mt-0.5 size-3.5 shrink-0 text-terracotta" />
          <span>{progress === 100 ? "Every promise kept. " : "No need for perfect. "}<strong className="font-semibold text-terracotta">Just keep going.</strong></span>
        </p>
      </div>
    </div>
  );
}

const days = ["M", "T", "W", "T", "F", "S", "S"];
const habits = ["Wake at 6", "Journal", "Deep work", "Move body", "Read"];
const misses = new Set(["1-5", "3-2", "4-6"]);

export function RoutineChart() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: false, amount: 0.5 });
  return (
    <div ref={ref} className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6 md:p-8">
      <div className="flex items-baseline justify-between">
        <h3 className="font-display text-2xl">Daily Routine Chart</h3>
        <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">This week</span>
      </div>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)_repeat(7,2rem)] items-center gap-x-2 gap-y-3 sm:grid-cols-[minmax(0,1fr)_repeat(7,2.5rem)]">
        <span />
        {days.map((d, i) => (
          <span key={i} className="text-center font-mono text-xs font-medium text-muted-foreground">{d}</span>
        ))}
        {habits.map((h, r) => (
          <div key={h} className="contents">
            <span className="truncate text-sm">{h}</span>
            {days.map((_, c) => {
              const on = !misses.has(`${r}-${c}`);
              return (
                <div key={c} className="grid aspect-square place-items-center rounded-lg border border-border bg-muted">
                  {on && (
                    <motion.div
                      initial={false}
                      animate={inView ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 400, damping: 18, delay: inView ? (r + c) * 0.08 : 0 }}
                      className="grid size-full place-items-center rounded-lg bg-sage-deep text-primary-foreground"
                    >
                      <Check className="size-4" />
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProgressCard() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.6 });
  const v = useMotionValue(0);
  const rounded = useTransform(v, (n) => Math.round(n));
  const dash = useTransform(v, (n) => 2 * Math.PI * 54 * (1 - n / 100));
  useEffect(() => {
    const c = animate(v, inView ? 92 : 0, { duration: inView ? 1.8 : 0.3, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [inView, v]);
  return (
    <div ref={ref} className="rounded-2xl border border-primary bg-primary p-6 text-primary-foreground shadow-card sm:p-8">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] opacity-70">Progress Evaluation</p>
      <div className="mt-6 flex items-center gap-6">
        <svg viewBox="0 0 120 120" className="size-32 shrink-0 -rotate-90">
          <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="10" />
          <motion.circle cx="60" cy="60" r="54" fill="none" stroke="var(--sage)" strokeWidth="10" strokeLinecap="round" strokeDasharray={2 * Math.PI * 54} style={{ strokeDashoffset: dash }} />
        </svg>
        <div>
          <p className="font-display text-6xl"><motion.span>{rounded}</motion.span>%</p>
          <p className="mt-1 text-sm opacity-80">Commitment score</p>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-3 text-center text-xs">
        {[["32", "Habits kept"], ["12", "Day streak"], ["+8%", "vs last week"]].map(([a, b]) => (
          <div key={b} className="rounded-xl bg-primary-foreground/10 p-3">
            <p className="font-display text-xl">{a}</p>
            <p className="opacity-70">{b}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
