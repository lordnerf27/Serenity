# Status

Last updated: 2026-12-05 by Claude. Update at the end of every work session.

## Plain-English summary for Ibrahim
- The new phone app (iPhone + Android) now exists in the `app/` folder. It's an empty shell with the colours, login security and safety checks set up, and no real screens yet.
- GitHub now checks the app's code automatically every time it changes.
- Cleaned up the repo and set up shared notes for you and Sahar (this file, the decision log, CLAUDE.md).
- Next, without needing you: design the screens, write the meditation scripts, build the audio pipeline, and prepare the database changes.
- Parked until you have time: Apple and Google developer accounts, the Expo account, app keys, and the database password. Nothing is blocked on them yet.

## Done
- MED-5 Node.js + ffmpeg on Ibrahim's PC (15 Nov)
- MED-15 Linear project, milestones, labels, tasks (15 Nov)
- MED-16 Repo synced and cleaned; old HANDOFF.md archived to `docs/archive/` (5 Dec)
- `profiles` table created in Supabase (5 Dec, see D13)

## In progress
- MED-17 Shared-notes system — docs done; waiting on Linear↔GitHub integration and `gh` (see below)
- MED-18 Native app in `app/` — code done and verified (Expo SDK 58, Expo Router, TypeScript, NativeWind, encrypted Supabase session, Jest, ESLint + Prettier; `npm run check` green, iOS + Android bundles build). Remaining: run on a real phone via a development build (needs Expo account + Supabase key below).

- MED-19 CI — workflow `.github/workflows/app-ci.yml` pushed (7f6375e); runs `npm run check` in `app/` on PRs and pushes to main. Verified locally with a clean `npm ci`. Remaining: confirm the first run is green and turn on branch protection (Ibrahim).

## Next (Claude)
- MED-21 Supabase migrations folder — needs the database password to pull the real schema (see Waiting on Ibrahim)

## Waiting on Ibrahim
Linear shows these as not started; confirm in Linear if any are already done.
- Apple Developer account ($99/yr) and Google Play developer account ($25); both take days to approve
- Pick the app name from the shortlist (LAUNCH_PLAN.md §2); buy the domain
- Accounts: Expo, RevenueCat, Cloudflare (R2), Resend, Sentry, PostHog
- Confirm ElevenLabs + Suno plans include commercial use
- Re-invite Sahar to GitHub; add Sahar to Linear
- Connect the GitHub integration in Linear (Linear → Settings → Integrations → GitHub)
- Create `app/.env` from `app/.env.example` with the Supabase publishable key (Supabase dashboard → Project Settings → API Keys)
- Check GitHub → Serenity → Actions: the "App CI" run on commit 7f6375e is green
- Turn on branch protection: GitHub → Settings → Branches → add rule for `main` → require status check "Typecheck, lint, test"
- For MED-21: Supabase database password (Project Settings → Database), entered by you when Claude runs `supabase db pull`
- Vercel dashboard: confirm the latest web deploy succeeded

## Known gaps
- GitHub CLI (`gh`) is not installed, so Claude can't open pull requests from the terminal yet; feature branches are merged into `main` locally.
- Native app: scaffold only; no screens yet. Not yet run on a device.
- Audio: 3 legacy MP3s only; 0 of 50 planned tracks produced; pilot (MED-52) not done.

## Legacy web app (`src/`)
Live at https://serenity-pi-three.vercel.app. Production build passes (checked 5 Dec). Features: auth incl. password reset, onboarding with display name, 6 themes / 31 sessions (3 with audio), breathing, 8 sleep sounds (no audio), player with lock-screen controls and sleep timer, session history, streak and mood tracking, daily reminders (in-app + web push), profile and settings page.
