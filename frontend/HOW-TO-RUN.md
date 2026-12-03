# Cadence — Daily Commitment & Progress Tracker

A four-page TanStack Start (React 19 + Vite) app: an animated landing page, a trial
workspace, a login page, and a signed-in dashboard with an editable daily plan and a
progress graph.

## Run it

```bash
bun install
bun run dev
```

Open http://localhost:8080.

Other commands:

```bash
bun run build     # production build
bun run test      # run the test suite (vitest)
bun run lint      # eslint
```

## Pages

| Path | What it is |
| --- | --- |
| `/` | Landing page: animated hero, 3D planner card, 7-day routine chart, 92% progress card, steps, consistency bars, light/dark switch |
| `/try` | Trial entry — opens the dashboard with no account |
| `/dashboard` | Greeting by time of day, streak counter with 7-day dots, yesterday's focus nudge, progress graph |
| `/todays-plan` | The editable daily plan (16 rows: 13 defaults + 3 custom), submit button, timeline graph, tomorrow reminder |
| `/login` | Sign In / Create Account tabs, "Continue with Google" |

## Needs your own server

Sign-in, saved commitments, saved records, and the live daily quote all talk to a
separate backend. Its address is `VITE_CADENCE_API_URL`, default
`http://localhost:8080` (set it in a `.env` file to change it).

Endpoints the app calls:

| Method + path | Used for |
| --- | --- |
| `GET /api/quote` | Daily quote (falls back to a built-in one) |
| `POST /api/auth/login`, `POST /api/auth/signup` | Email sign-in / sign-up, returns a JWT |
| `GET /oauth2/authorization/google` | Google sign-in link |
| `GET /api/commitments` | Load your saved activities |
| `POST /api/commitments`, `PUT /api/commitments/{id}`, `DELETE /api/commitments/{id}` | Add, change, delete an activity |
| `POST /api/records/submit` | Save today's record |
| `GET /api/records/history` | Past records for the graph |
| `DELETE /api/records/clear` | "Clear All My Data" |

Requests carry `Authorization: Bearer <token>` when a token is present. Your server
must allow cross-origin requests from wherever this app is served.

## Works with no server

The landing page, the trial workspace, the daily plan editing, ticking activities,
submitting a trial record, the timeline and multi-day graph, the streak dots, and
dark mode. Trial progress lives in memory: it survives moving between pages and is
gone on a refresh, as intended.

## Where to change things

- Colours, fonts, dark-mode values: `src/styles.css`
- Daily quote fallback text: `src/lib/cadence-api.ts`
- Default schedule rows (the 13 time blocks): `src/lib/schedule.ts`
- Landing-page copy and sample numbers: `src/routes/index.tsx`
- The planner / routine / progress cards: `src/components/landing/cards.tsx`
- Motion effects (ambient orbs, magnetic buttons, spotlight headline, 3D tilt):
  `src/components/landing/effects.tsx`
- Shared state (rows, history, sign-in, save/submit/clear):
  `src/components/cadence/workspace.tsx`

## Fonts and icons

Cormorant Garamond (headlines), Plus Jakarta Sans (body), JetBrains Mono (small
labels) — loaded from Google Fonts in `src/routes/__root.tsx`. Icons from
`lucide-react`. Charts from `recharts`.

## Sample data

The consistency-bar percentages on the landing page and the 92% score in the
progress card are fixed sample numbers, not real data.
