import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Check, Moon, Sun } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { fetchQuote, FALLBACK_QUOTE } from "@/lib/cadence-api";

export const ease = [0.22, 1, 0.36, 1] as const;

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("cadence-theme", next ? "dark" : "light");
  };
  return (
    <Button variant="outline" size="icon" type="button" onClick={toggle} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} className="grid size-9 place-items-center rounded-full border border-border bg-card text-foreground transition-transform duration-500 hover:rotate-12">
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
  );
}

export function SiteNav({ right }: { right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3.5">
        <Link to="/" className="flex items-center gap-2.5 font-display text-2xl font-semibold">
          <span className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground"><Check className="size-4" strokeWidth={2.5} /></span>
          Cadence
        </Link>
        <nav className="flex items-center gap-2 text-sm sm:gap-5" aria-label="Main navigation">
          <Link to="/dashboard" className="link-underline hidden text-muted-foreground sm:inline">Try it</Link>
          <Link to="/login" className="link-underline hidden text-muted-foreground sm:inline">Login</Link>
          {right}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

export function QuoteStrip() {
  const [q, setQ] = useState(FALLBACK_QUOTE);
  useEffect(() => { fetchQuote().then(setQ); }, []);
  return (
    <motion.aside initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} aria-label="Daily quote"
      className="mx-auto mt-6 flex max-w-6xl flex-col gap-2 border-y border-border bg-card/60 px-5 py-4 sm:mx-5 sm:flex-row sm:items-center sm:gap-4 sm:rounded-xl sm:border lg:mx-auto">
      <span className="w-fit rounded bg-secondary px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-sage-deep">Daily quote</span>
      <p className="flex-1 font-display text-lg italic">“{q.text}”</p>
      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{q.author}</span>
    </motion.aside>
  );
}

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.9, ease, delay }}>
      {children}
    </motion.div>
  );
}
