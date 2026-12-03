import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { ease, SiteNav } from "@/components/cadence/site";
import { useWorkspace } from "@/components/cadence/workspace";
import { GOOGLE_AUTH_URL, login, signup } from "@/lib/cadence-api";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Cadence" },
      { name: "description", content: "Sign in or create a Cadence account to keep your commitment history." },
      { property: "og:title", content: "Sign in — Cadence" },
      { property: "og:description", content: "Sign in or create a Cadence account to keep your commitment history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { refreshSession } = useWorkspace();
  const [tab, setTab] = useState<"in" | "up">("in");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? ""), password = String(f.get("password") ?? ""), name = String(f.get("name") ?? "");
    setBusy(true); setError(""); setNote("");
    try {
      if (tab === "in") { await login(email, password); refreshSession(); navigate({ to: "/dashboard" }); }
      else if (await signup(name, email, password)) { refreshSession(); navigate({ to: "/dashboard" }); }
      else { setNote("Account created. Please sign in."); setTab("in"); }
    } catch (err) {
      setError(err instanceof TypeError ? "Can't reach the Cadence server. Is it running?" : err instanceof Error ? err.message : "Something went wrong.");
    } finally { setBusy(false); }
  }

  const field = "w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm outline-hidden transition-colors focus:border-primary";
  return (
    <div className="min-h-screen bg-editorial-grid">
      <SiteNav />
      <main className="mx-auto max-w-md px-5 py-14">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }} className="rounded-2xl border border-border bg-card p-7 shadow-card">
          <h1 className="font-display text-4xl">Welcome <em className="text-primary">back.</em></h1>
          <div role="tablist" className="mt-6 grid grid-cols-2 rounded-lg bg-muted p-1 text-sm">
            {(["in", "up"] as const).map((t) => (
              <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => { setTab(t); setError(""); }} className={`relative rounded-md py-2 font-medium ${tab === t ? "text-foreground" : "text-muted-foreground"}`}>
                {tab === t && <motion.span layoutId="tab" className="absolute inset-0 rounded-md bg-card shadow-sm" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                <span className="relative">{t === "in" ? "Sign In" : "Create Account"}</span>
              </button>
            ))}
          </div>
          <a href={GOOGLE_AUTH_URL} className="mt-6 flex w-full items-center justify-center gap-3 rounded-lg border border-border bg-background px-4 py-3 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:border-primary">
            <svg aria-hidden viewBox="0 0 24 24" className="size-4"><path fill="currentColor" d="M21.35 11.1H12v2.98h5.35c-.23 1.4-1.66 4.1-5.35 4.1a5.9 5.9 0 0 1 0-11.8c1.84 0 3.07.78 3.77 1.45l2.57-2.48C16.7 3.83 14.55 2.9 12 2.9a9.1 9.1 0 1 0 0 18.2c5.25 0 8.73-3.69 8.73-8.89 0-.6-.07-1.05-.15-1.5Z"/></svg>
            Continue with Google
          </a>
          <div className="my-5 flex items-center gap-3 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"><span className="h-px flex-1 bg-border" />or email<span className="h-px flex-1 bg-border" /></div>
          <form onSubmit={onSubmit} className="space-y-3">
            {tab === "up" && <input name="name" required placeholder="Your name" aria-label="Your name" className={field} />}
            <input name="email" type="email" required placeholder="Email" aria-label="Email" className={field} />
            <input name="password" type="password" required minLength={6} placeholder="Password" aria-label="Password" className={field} />
            {error && <p role="alert" className="text-sm text-terracotta">{error}</p>}
            {note && <p className="text-sm text-primary">{note}</p>}
            <button disabled={busy} className="w-full rounded-lg bg-primary py-3 text-sm font-medium text-primary-foreground transition-transform hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-60">
              {busy ? "Please wait…" : tab === "in" ? "Sign In" : "Create Account"}
            </button>
          </form>
        </motion.div>
      </main>
    </div>
  );
}
