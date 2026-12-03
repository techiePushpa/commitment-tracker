<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Landing page animations use framer-motion; shared effects live in src/components/landing/effects.tsx (reuse them for new CTAs/sections).
- Cadence pages (/try, /login, /dashboard, /todays-plan) talk to the user's own server via src/lib/cadence-api.ts; base URL is VITE_CADENCE_API_URL (default http://localhost:8080). Why: the brief specifies an external JWT + Google OAuth backend, not Lovable Cloud.
- Trial plans and record snapshots live only in the root WorkspaceProvider; signed-in commitments use the external commitments API. Why: trial navigation must retain state while a refresh discards it, and account data must be server-persisted.
- Schedule calculations live in src/lib/schedule.ts and exclude rows without an activity; records hold immutable schedule snapshots. Why: blank custom slots must not dilute scores or change past timelines.
- External commitments use GET/POST /api/commitments and PUT/DELETE /api/commitments/{id}, with time/name/done fields. Why: a single adapter isolates the Spring Boot contract from presentation.
- Theme: `.dark` class on <html>, saved as localStorage "cadence-theme", applied by an inline script in __root before paint. Base styles read var(--background) directly so the class switch recolours the page.
