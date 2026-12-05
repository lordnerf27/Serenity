# Status

Last updated: 2026-12-05 by Claude. Update at the end of every work session.

## Done
- MED-5 Node.js + ffmpeg on Ibrahim's PC (15 Nov)
- MED-15 Linear project, milestones, labels, tasks (15 Nov)
- MED-16 Repo synced and cleaned; old HANDOFF.md archived to `docs/archive/` (5 Dec)
- `profiles` table created in Supabase (5 Dec, see D13)

## In progress
- MED-17 Shared-notes system (this file, DECISIONS.md, CLAUDE.md rewrite)

## Next (Claude)
- MED-18 Create the Expo + TypeScript app
- MED-21 Supabase migrations folder
- MED-19 GitHub Actions CI

## Waiting on Ibrahim
Linear shows these as not started; confirm in Linear if any are already done.
- Apple Developer account ($99/yr) and Google Play developer account ($25); both take days to approve
- Pick the app name from the shortlist (LAUNCH_PLAN.md §2); buy the domain
- Accounts: Expo, RevenueCat, Cloudflare (R2), Resend, Sentry, PostHog
- Confirm ElevenLabs + Suno plans include commercial use
- Re-invite Sahar to GitHub; add Sahar to Linear
- Connect the GitHub integration in Linear (Linear → Settings → Integrations → GitHub)

## Known gaps
- GitHub CLI (`gh`) is not installed, so Claude can't open pull requests from the terminal yet; work is committed to `main` for now.
- Native app: not started.
- Audio: 3 legacy MP3s only; 0 of 50 planned tracks produced; pilot (MED-52) not done.

## Legacy web app (`src/`)
Live at https://serenity-pi-three.vercel.app. Production build passes (checked 5 Dec). Features: auth incl. password reset, onboarding with display name, 6 themes / 31 sessions (3 with audio), breathing, 8 sleep sounds (no audio), player with lock-screen controls and sleep timer, session history, streak and mood tracking, daily reminders (in-app + web push), profile and settings page.
