# Serenity — rules for Claude

Lo-fi meditation app (working name; rename pending). Being rebuilt as a native iPhone + Android app (Expo + TypeScript). The React + Vite web app in the repo root (`src/`) is **legacy**: keep it running, build new features in the native app.

## No assumptions — verify everything (D21)

This rule outranks speed. Ibrahim cannot check the code himself, so a confident
wrong answer costs him more than a slow one.

- **Never state something as true because it was true before.** A memory, an old
  message, `STATUS.md`, a Linear status, or something from an earlier session is
  a *claim about the past*. Re-check it against the thing itself: the file, the
  repo, the live dashboard, `git log`, the real API.
- **Never state a third-party fact from memory** — prices, plan limits, credit
  allowances, SDK versions, API shapes, licence terms. Look it up in the current
  official docs or the account's own dashboard, and say where it came from. If a
  number can only be confirmed inside Ibrahim's account, say so and ask him to
  read it off the screen rather than guessing it.
- **Never report work as done without running the check.** Build, type-check,
  lint, test — run them and paste the real result. "Should work" is not done.
- **Do things in the right order.** Before starting a task, confirm the things it
  depends on are actually in place (migration applied, key present, account
  created, previous task finished). If a dependency is missing, say so and pick
  work that isn't blocked instead of building on a guess.
- **Separate fact from estimate.** Label anything uncertain as an estimate, and
  say what would make it certain. Never round an unknown into a number.
- **When a check is impossible**, say plainly what could not be verified and what
  the risk is. Silence reads as confirmation.

## Read first, every session
- `docs/STATUS.md` — what's done, in progress, blocked. Start here.
- Linear project **Launch v1** (team MED) — the task list: https://linear.app/meditation-app-serenity/project/launch-v1-ios-android-15-dec-d70563a36a64
- `docs/DECISIONS.md` — why things are the way they are. Check before reversing anything.
- `docs/LAUNCH_PLAN.md` — the full plan, read when picking or scoping work.

## Workflow
1. Pick the next task from Linear; move it to **In Progress**.
2. **Verify, then act**: confirm current state from the repo, Linear, or the live service before building on it. A memory or doc is a claim about the past.
3. Build it. Branch name = the Linear issue's git branch name (e.g. `ibrahimbashir/med-18-...`) so Linear links it.
4. **Hygiene pass**: re-read every changed file top to bottom; remove dead code, unused imports and variables, and leftover scaffolding. Each file reads as if written in one clean pass.
5. Run the checks the project has (build, type-check, lint, tests) and confirm they pass.
6. Commit, push, move the Linear issue to **Done** with a short comment (commit hash + what changed).
7. Before ending the session: update `docs/STATUS.md`; append any new decision to `docs/DECISIONS.md` (append-only, numbered, dated).

## Working with Ibrahim
Zero coding experience; relies on Claude for all code. Explain every manual step he must do (dashboards, SQL, accounts) click by click. Batch his tasks and keep working on everything that doesn't need him; stop and ask only when blocked.

## Coding standards
- Choose the architecturally sound solution; if the correct fix touches three files, touch three.
- Change only code related to the task.
- Build features so they extend cleanly later.

## Native app (`app/`)
- Expo SDK 58 + Expo Router + TypeScript. Read `app/AGENTS.md` before touching Expo APIs: check the versioned Expo docs, not memory.
- Verify every change with `cd app && npm run check` (typecheck + lint + tests); bundle with `npx expo export --platform ios --platform android`.
- Add packages with `npx expo install <pkg>`; for dev-only tools run `npm install -D <pkg>` afterwards to move them into devDependencies (the `-- --dev` passthrough doesn't reach npm in this shell).
- Colors come from `src/theme/colors.js`, named by role (`bg`, `accent`, `warm`, `text`); type families come from `src/theme/fonts.js`. Tailwind and code both read both. Use the components in `src/components/text.tsx` rather than restating sizes.
- Verified SDK 58 facts the published docs get wrong: `Tabs` is **not** exported from the `expo-router` root — import it from `expo-router/tabs`. `expo-router` 58 does not depend on React Navigation (it vendors bottom-tabs and uses `standard-navigation`), so do not install `@react-navigation/*`. Read the installed package types when a doc page and the code disagree.
- Supabase session is encrypted on device (`src/lib/large-secure-store.ts`). Keys go in `app/.env` (template: `app/.env.example`).

## Audio pipeline (`content/pipeline/`)
- Node 26 TypeScript + ffmpeg; builds a track from a script in `docs/content/scripts/`. Check with `cd content/pipeline && npm run check`. See its README.

## Backend — Supabase (shared by web and native)
Project ref `ndvsnpxdcjkgeeyogrex`. Facts that live only in the dashboard:
- Tables: `sessions` (per-listen log + mood), `push_subscriptions` (web push, to be retired — MED-31), `profiles` (id → auth.users, display_name, avatar_emoji; auto-created on signup by trigger `on_auth_user_created`). All have RLS limiting rows to their owner.
- Storage bucket `Audio` (public) holds the 3 legacy MP3s.
- Auth: Site URL = the Vercel URL; redirect allowlist includes `/reset-password`.
- Edge Function `send-reminders` runs via pg_cron every 15 min; secrets `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_EMAIL`.
- New schema changes are migration files in `supabase/migrations/`, applied by Claude with `supabase db push` once MED-21's baseline exists (D18); until then they are unapplied. Record any dashboard-only change in STATUS.md.

## Legacy web app (`src/`)
- Live at https://serenity-pi-three.vercel.app; Vercel deploys every push to `main`.
- Local dev: `npm install`, `npm run dev`, `npm run build` (Node is installed on Ibrahim's PC).
- Design: lo-fi dark ("dim room, warm lamp"); tokens in `tailwind.config.js` — reuse them in the native app.
- Audio URLs encode `&` as `%26`.
