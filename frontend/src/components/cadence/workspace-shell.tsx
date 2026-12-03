import { Link, useNavigate } from '@tanstack/react-router';
import { type ReactNode } from 'react';
import { LogOut, RefreshCw } from 'lucide-react';
import { SiteNav } from './site';
import { useWorkspace } from './workspace';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const { signedIn, ready, error, reload, logout } = useWorkspace();
  const navigate = useNavigate();
  return <div className="min-h-screen bg-editorial-grid">
    <SiteNav right={signedIn ? <Button title="Log out" variant="ghost" size="icon" aria-label="Log out" onClick={() => { logout(); navigate({ to: '/' }); }}><LogOut /></Button> : undefined} />
    {ready && !signedIn && <div className="border-b border-border bg-secondary/60"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4"><p className="max-w-3xl text-xs leading-relaxed text-secondary-foreground"><strong>Trial Mode</strong> — Your records are not saved in trial mode. Sign in with Google or Create an Account to save your history permanently.</p><Button asChild variant="outline" size="sm"><Link to="/login">Sign In</Link></Button></div></div>}
    {error && <div role="alert" className="mx-auto mt-5 flex max-w-6xl items-center justify-between gap-3 border-y border-terracotta/30 bg-background px-5 py-3 text-sm text-terracotta"><p>{error}</p><Button variant="ghost" size="icon" aria-label="Retry connection" onClick={reload}><RefreshCw /></Button></div>}
    {ready ? children : <p className="p-12 text-center text-sm text-muted-foreground">Loading your day…</p>}
  </div>;
}
export function WorkspaceFooter() {
  const { signedIn, clear, busy } = useWorkspace();
  return <footer className="mx-auto mt-12 flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-border px-5 py-7">
    <p className="font-mono text-[10px] text-muted-foreground">CADENCE · SMALL PROMISES. REAL CHANGE.</p>
    <AlertDialog><AlertDialogTrigger asChild><Button variant="ghost" size="sm" disabled={busy} className="text-terracotta">Clear All My Data</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Clear all your data?</AlertDialogTitle><AlertDialogDescription>{signedIn ? 'This permanently deletes your saved commitments and records from your account. It cannot be undone.' : 'This removes your trial plan edits and submitted records. The default plan will be restored.'}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Keep my data</AlertDialogCancel><AlertDialogAction onClick={clear}>Yes, delete everything</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </footer>;
}
