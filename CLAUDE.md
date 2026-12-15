# Serenity — rules for Claude

Lo-fi meditation app (working name; rename pending). A native iPhone + Android app (Expo + TypeScript) in `app/`. The old React + Vite web app was retired on 15 Dec (D46); its address shows a one-page notice from `site/`.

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

## Backend — Supabase
Project ref `ndvsnpxdcjkgeeyogrex`. Tables: `profiles`, `themes`, `tracks`, `plays`, `favourites`, all with RLS limiting rows to their owner (catalog tables are read-only to users). Facts that live only in the dashboard:
- Storage bucket `Audio` (public) holds 3 MP3s from the retired web app; the app plays one as its stand-in (D25). Audio URLs encode `&` as `%26`.
- Auth: Site URL = https://serenity-pi-three.vercel.app, which now serves only the one-page notice in `site/` (D46), so confirmation emails still land somewhere sensible.
- Schema changes are migration files in `supabase/migrations/`, applied by Claude with `supabase db push`. Record any dashboard-only change in STATUS.md.

## Notice page (`site/`)
- The web app was retired 15 Dec (D46). Vercel now serves `site/index.html` for every path (`vercel.json`, no build step) and still deploys every push to `main`.
