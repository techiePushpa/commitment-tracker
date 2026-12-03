import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { AmbientBackground, Keyword, MagneticButton, SpotlightHeadline, TiltCard } from "@/components/landing/effects";
import { PlannerCard, ProgressCard, RoutineChart } from "@/components/landing/cards";
import { QuoteStrip, Reveal, SiteNav } from "@/components/cadence/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cadence — Daily Commitment & Progress Tracker" },
      { name: "description", content: "Plan your day, keep your routines, and see how committed you really are." },
      { property: "og:title", content: "Cadence — Daily Commitment & Progress Tracker" },
      { property: "og:description", content: "Plan your day, keep your routines, and see how committed you really are." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const spring = { type: "spring" as const, stiffness: 70, damping: 18 };
const slide = (dir: number) => ({
  initial: { opacity: 0, x: 120 * dir },
  whileInView: { opacity: 1, x: 0 },
  viewport: { once: false, amount: 0.3 },
  transition: spring,
});

function Index() {
  return (
    <div className="relative min-h-screen overflow-x-hidden text-foreground">
      <AmbientBackground />
      <SiteNav />

      <main>
        <QuoteStrip />

        <section id="planner" className="mx-auto grid max-w-6xl scroll-mt-8 items-center gap-14 px-6 pb-24 pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
            <p className="mb-5 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-sage-deep">Small promises · Kept daily</p>
            <SpotlightHeadline>Make commitments you <em className="italic">actually</em> keep.</SpotlightHeadline>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
              Cadence turns intentions into <Keyword>daily routines</Keyword>, tracks every <Keyword>kept promise</Keyword>, and shows your real <Keyword>commitment score</Keyword>.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <MagneticButton href="/dashboard">Try Without Account</MagneticButton>
              <MagneticButton variant="ghost" href="/login">Login / Continue with Google <ArrowUpRight aria-hidden className="size-4" /></MagneticButton>
            </div>
            <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              <span>No account needed to try</span><span>·</span><span>Two minutes a day</span>
            </p>
          </motion.div>
          <motion.div className="flex justify-center lg:justify-end" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...spring, delay: 0.2 }}>
            <motion.div animate={{ y: [0, -14, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
              <TiltCard><PlannerCard /></TiltCard>
            </motion.div>
          </motion.div>
        </section>

        <section id="routines" className="mx-auto grid max-w-6xl scroll-mt-8 items-center gap-12 px-6 py-24 lg:grid-cols-[1fr_1.3fr]">
          <motion.div {...slide(-1)}>
            <p className="section-label">01 · Build the rhythm</p>
            <h2 className="mt-4 font-display text-4xl md:text-5xl">Your week, one glance.</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">Every check is a vote for who you&apos;re becoming. Watch the <Keyword>streaks</Keyword> build across all seven days.</p>
          </motion.div>
          <motion.div {...slide(1)}><RoutineChart /></motion.div>
        </section>

        <section id="progress" className="mx-auto grid max-w-6xl scroll-mt-8 items-center gap-12 px-6 py-24 lg:grid-cols-[1.1fr_1fr]">
          <motion.div {...slide(-1)}><ProgressCard /></motion.div>
          <motion.div {...slide(1)}>
            <p className="section-label">02 · Tell the truth</p>
            <h2 className="mt-4 font-display text-4xl md:text-5xl">Honest progress, not vanity stats.</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">A weekly <Keyword>evaluation</Keyword> weighs what you planned against what you did, so you know exactly where to adjust.</p>
          </motion.div>
        </section>

        <section id="workflow" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-24">
          <Reveal className="max-w-xl">
            <p className="section-label">How it works</p>
            <h2 className="mt-4 font-display text-4xl md:text-5xl">Four steps, <em>every</em> day.</h2>
          </Reveal>
          <ol className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Choose", "Pick a few commitments that matter — wake time, water, movement, focus."],
              ["Tick", "Check each one off as you keep it. Small, tactile, satisfying."],
              ["Submit", "Close the day with one tap. Sign in to keep your history."],
              ["Reflect", "See your consistency chart and what to protect tomorrow."],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.08} className="bg-card p-7">
                <li className="list-none">
                  <span className="font-mono text-xs text-terracotta">0{i + 1}</span>
                  <h3 className="mt-5 font-display text-3xl">{t}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{d}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </section>

        <section id="consistency" className="mx-auto max-w-4xl scroll-mt-20 px-6 py-16">
          <Reveal>
            <p className="section-label">Consistency breakdown</p>
            <h2 className="mt-4 font-display text-4xl md:text-5xl">Where your <em>habits</em> stand.</h2>
          </Reveal>
          <div className="mt-10 space-y-6">
            {[["Wake up at 5:00 AM", 86], ["Drink 2L Water", 94], ["1 Hour Exercise", 71], ["Deep Focus Study", 64]].map(([name, v], i) => (
              <Reveal key={name} delay={i * 0.08}>
                <div className="flex justify-between text-sm"><span>{name}</span><span className="font-mono text-muted-foreground">{v}%</span></div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                  <motion.div className={`h-full rounded-full ${Number(v) < 70 ? "bg-terracotta" : "bg-primary"}`} initial={{ width: 0 }} whileInView={{ width: `${v}%` }} viewport={{ once: true }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.15 + i * 0.1 }} />
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="start" className="mx-auto max-w-4xl scroll-mt-8 px-6 py-28 text-center">
          <motion.div {...slide(1)}>
            <p className="section-label">Your next kept promise starts here</p>
            <h2 className="mt-5 font-display text-4xl md:text-6xl">Start keeping your word to yourself.</h2>
            <div className="mt-10 flex justify-center"><MagneticButton href="/dashboard">Try Without Account</MagneticButton></div>
          </motion.div>
        </section>
      </main>
      <footer className="mx-auto flex max-w-6xl flex-col gap-2 border-t border-border px-6 py-8 text-center font-mono text-[10px] uppercase tracking-wider text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:text-left">
        <span>© 2026 Cadence</span><span>Small promises. Real change.</span>
      </footer>
    </div>
  );
}
