# Serenity — Project Context for Claude

## What this is
A **lo-fi meditation** PWA — guided meditation sessions paired with chill lo-fi aesthetics.
Built with React + Vite + Tailwind CSS. Backend: Supabase (auth + database + storage).
Deployed on Vercel. Code lives on GitHub: https://github.com/lordnerf27/Serenity

## Who is Ibrahim
Zero coding experience. Needs every step explained. Wants the highest quality, architecturally sound code — not quick fixes. Always use the most effective method. If the correct fix touches 3 files, touch 3.

## Live URL
https://serenity-pi-three.vercel.app

## Tech stack
- React 18 + Vite 5
- Tailwind CSS (custom design tokens in tailwind.config.js)
- React Router v6
- Supabase JS v2
- Lucide React icons
- framer-motion (installed, available)
- PWA via vite-plugin-pwa

## Project structure
- src/pages/ — all screens
- src/components/layout/ — AppShell, BottomNav
- src/components/ui/ — Button, Card, Input, SleepTimer, PWAInstallBanner, MoodSelector
- src/context/AuthContext.jsx — Supabase auth wrapper
- src/lib/supabase.js — Supabase client (null if env vars missing)
- src/hooks/useMediaSession.js — Media Session API (lock screen audio)
- src/hooks/useProgress.js — session fetch/stats from Supabase + saveSession() + updateSessionMood()
- src/hooks/useProfile.js — user profile (display name, avatar emoji) from Supabase profiles table
- src/hooks/useReminder.js — daily reminders: in-app (Notification API) + Web Push subscription
- src/data/content.js — all content (themes, sessions, sounds, quotes)
- public/sw-push.js — service worker push notification handler
- supabase/functions/send-reminders/index.ts — Edge Function for push notifications (cron)

## Screens / Routes
- /login, /signup — public auth
- /forgot-password — public, email reset
- /reset-password — unguarded, receives Supabase recovery token from email link
- /onboarding — private, first-run 4-step flow (name, goal, experience)
- /settings — private, full-screen account/profile/reminders page
- / — Home (with "Continue where you left off" showing last session)
- /meditate → /meditate/:themeId — theme list → session list
- /breathe — breathing techniques
- /sleep — ambient sound grid
- /progress — stats, streak, history, mood trend, reminder settings
- /player/:themeId/:sessionId — full-screen audio player (with pre-session mood check-in)
- /complete — post-session completion screen (with post-session mood check-in)

## Design language
Lo-fi, warm, cozy — like a dimly lit room with a warm lamp. Dark mode.
Palette: deep indigo backgrounds, warm lavender/purple accents, amber secondary, warm off-white text.
Mobile-first. Max width container. Heavily rounded corners. Soft dark shadows.
Custom Tailwind tokens:
- cream (50/100/200) — deep indigo backgrounds (#121019, #1c1a2b, #262435)
- sage (300/400/500) — warm lavender accent (#c0b0d8, #9a82c0, #7c64a6)
- mist (300/400) — warm amber secondary (#ecc88e, #d4a85c)
- stone (400/600/800) — warm off-white text (#68607e, #a59cb8, #e6def2)

## Coding standards — CRITICAL
- Always use the most effective, architecturally sound solution.
- Never take shortcuts that create technical debt or make future fixes harder.
- If a fix touches one file but the correct fix touches three, touch three.
- Never alter unrelated code just to make something work locally.
- Every new feature should be built in a way that is easy to extend later.
- **Code hygiene:** After every batch of changes, re-read each changed file top to bottom. Remove dead code, orphaned imports, unused variables, redundant logic, and leftover scaffolding from previous iterations. Every file must read as if written in one clean pass — not patched 100 times. Never leave commented-out code or dangling fragments.

## What's built (complete)
- [x] Auth: sign up → onboarding → home, sign in, sign out
- [x] Forgot password + reset password (full email flow)
- [x] Onboarding (3-step: welcome, goal, experience — localStorage persisted)
- [x] All 5 main screens (Home, Meditate, Breathe, Sleep, Progress)
- [x] 6 meditation themes, 31 sessions
- [x] 8 sleep sounds
- [x] 3 breathing techniques with animated timer
- [x] Full audio player (progress bar, volume, skip ±15s)
- [x] Media Session API (lock screen controls, background playback)
- [x] Sleep timer (15/30/60/90m, auto-stops audio)
- [x] Session completion screen
- [x] Session saving to Supabase on completion
- [x] Progress tracking (streak, total time, weekly activity, session history)
- [x] PWA install banner (beforeinstallprompt)
- [x] PWA manifest + service worker
- [x] Vercel auto-deploy
- [x] Pre-session mood check-in (5-emoji scale, skippable, meditation only)
- [x] Post-session mood check-in (before→after journey display)
- [x] Mood trend on Progress page (average before vs after)
- [x] Daily reminder notifications — in-app (browser Notification API, time picker, toggle)
- [x] Daily reminder notifications — push (Web Push API + Edge Function + cron, works when app is closed)
- [x] Push notification service worker (sw-push.js, imported via workbox importScripts)
- [x] Password reset handles PKCE + implicit + race condition flows
- [x] "Continue where you left off" on Home (shows last session from Supabase)
- [x] Sleep sounds navigate to /sleep on end (not /complete)
- [x] Real streak value on completion screen
- [x] User profiles (display name, avatar emoji) stored in Supabase profiles table
- [x] Settings page (profile editing, reminders, sign out)
- [x] Onboarding collects display name (skippable)

## Supabase
- URL: https://ndvsnpxdcjkgeeyogrex.supabase.co
- Storage bucket: "Audio" (public) — holds MP3 files
- Database tables: "sessions", "push_subscriptions", "profiles"
- sessions: id, user_id, theme_id, session_id, session_title, duration_seconds, completed_at, mood_before, mood_after
- push_subscriptions: user_id (PK), endpoint, keys (jsonb), reminder_time, timezone, last_notified, created_at
- profiles: id (FK→auth.users, PK), display_name, avatar_emoji, created_at, updated_at (auto-created on signup via trigger)
- Auth URL config: Site URL = https://serenity-pi-three.vercel.app, Redirect URL = .../reset-password
- Edge Function: send-reminders (deployed, runs via pg_cron every 15 min)
- Secrets: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_EMAIL

## Audio
- 3 sessions have audioUrl: dc-1 (calm/relaxation 5min), sf-1 (deep focus 7min), ea-1 (anxiety 10min)
- Sleep sounds have no audio yet
- URLs stored in src/data/content.js on each session object as `audioUrl`
- & in filenames must be encoded as %26 in URL strings

## LocalStorage
- serenity_onboarded = '1' (skip onboarding)
- serenity_goal = e.g. 'stress' (user's selected goal)
- serenity_experience = e.g. 'new' (experience level)
- serenity_pwa_dismissed = '1' (skip PWA banner)
- serenity_reminder_enabled = '1' (daily reminder on)
- serenity_reminder_time = e.g. '08:00' (preferred reminder time)
- serenity_reminder_last_notified = 'YYYY-MM-DD' (prevents duplicate daily notifications)

## Known remaining issues
1. No audio for 28 meditation sessions or any sleep sounds yet (meditation-audio skill ready for production)
2. No subscription/paywall built yet (sessions without audioUrl show lock icon visually only)

## Environment variables
VITE_SUPABASE_URL — project URL
VITE_SUPABASE_ANON_KEY — anon public key
VITE_VAPID_PUBLIC_KEY — VAPID public key for Web Push notifications
(Set in Vercel dashboard + .env locally in Codespaces)

## Dev environment
GitHub Codespaces. Run: npm run dev -- --host
Two terminals: npm terminal + git terminal.
Port must be set to Public in Codespaces PORTS tab.
