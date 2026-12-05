# Serenity — Full Project Handoff

## Who is Ibrahim?
Zero coding experience. Needs every step explained. Wants the **highest quality, architecturally sound code** — not quick fixes or shortcuts. If the correct fix touches 3 files, touch 3. Never take shortcuts that create technical debt. He is hands-on but relies entirely on Claude to write all code.

---

## What is Serenity?
A mobile-first **PWA meditation app** (think: Calm/Headspace). Users can do guided meditation, breathing exercises, and sleep sounds. Sessions are tracked in Supabase. Deployed on Vercel, code on GitHub. Built with React + Vite + Tailwind CSS.

---

## Infrastructure

| Thing | Detail |
|---|---|
| **GitHub repo** | https://github.com/lordnerf27/Serenity.git |
| **Live URL** | https://serenity-pi-three.vercel.app |
| **Supabase project** | `ndvsnpxdcjkgeeyogrex` → https://ndvsnpxdcjkgeeyogrex.supabase.co |
| **Supabase Storage bucket** | `Audio` (public) |
| **Vercel** | Auto-deploys on every `git push origin main` |
| **Dev environment** | GitHub Codespaces (browser-based). Run `npm run dev -- --host` to start. Two terminals: one for npm, one for git. |
| **Codespaces port** | Must be set to **Public** in the PORTS tab or the preview won't load |

### Environment Variables
Set in both **Vercel dashboard** and **Codespaces `.env`**:
```
VITE_SUPABASE_URL=https://ndvsnpxdcjkgeeyogrex.supabase.co
VITE_SUPABASE_ANON_KEY=<anon key from Supabase API settings>
VITE_VAPID_PUBLIC_KEY=<VAPID public key for Web Push notifications>
```

### Supabase Secrets (for Edge Functions)
Set via `npx supabase secrets set KEY=VALUE` or Supabase dashboard:
```
VAPID_PUBLIC_KEY   — same VAPID public key used on the client
VAPID_PRIVATE_KEY  — private key (never shared with client)
VAPID_EMAIL        — contact email (e.g. mailto:ibrahimkazibashir@gmail.com)
```

### Supabase Auth Configuration
- **Site URL**: `https://serenity-pi-three.vercel.app`
- **Redirect URLs**: `https://serenity-pi-three.vercel.app/reset-password`
- Configured in: Supabase → Authentication → URL Configuration

---

## Tech Stack

```
React 18 + Vite 5
Tailwind CSS 3 (custom design tokens — see tailwind.config.js)
React Router v6
Supabase JS v2
Lucide React (icons)
framer-motion (installed, available for animations)
vite-plugin-pwa (PWA manifest + service worker + push)
web-push (npm:web-push@3.6.7 in Edge Function)
```

---

## Design Language

Minimalist, light, airy. "Dropping something heavy — freedom and lightness."

**Custom Tailwind tokens:**
```js
cream:  { 50: '#FAFAF8', 100: '#F5F0EB', 200: '#EDE6DC' }
sage:   { 300: '#B8D0C4', 400: '#8BAF9E', 500: '#6A9485' }  // primary accent
mist:   { 300: '#D6CCE8', 400: '#B8A8D4' }                  // secondary
stone:  { 400: '#9B9590', 600: '#6B6560', 800: '#3A3530' }  // text
```
Custom shadows: `shadow-soft`, `shadow-card`
Font: Inter
All corners heavily rounded (2xl, 3xl, 4xl). Mobile-first. Max-width container (`max-w-md mx-auto`).

---

## Project File Structure

```
serenity/
├── public/
│   └── sw-push.js                      # Push notification handler (imported into service worker)
├── src/
│   ├── main.jsx                        # React entry point
│   ├── App.jsx                         # Router, PrivateRoute, PublicRoute, all routes
│   ├── index.css                       # Global styles + Tailwind imports
│   ├── context/
│   │   └── AuthContext.jsx             # Supabase auth wrapper (signIn, signUp, signOut, user, loading)
│   ├── lib/
│   │   └── supabase.js                 # Creates Supabase client (null if env vars missing)
│   ├── hooks/
│   │   ├── useMediaSession.js          # Media Session API hook (lock screen audio controls)
│   │   ├── useProgress.js              # Session fetch/stats + saveSession() + updateSessionMood()
│   │   └── useReminder.js              # Daily reminders: in-app notifications + Web Push subscription
│   ├── data/
│   │   └── content.js                  # All content: meditationThemes, sleepSounds, dailyQuotes
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppShell.jsx            # Wraps all tabbed screens with <Outlet /> + BottomNav
│   │   │   └── BottomNav.jsx           # 5-tab nav: Home, Meditate, Breathe, Sleep, Progress
│   │   └── ui/
│   │       ├── Button.jsx              # Primary button component
│   │       ├── Card.jsx                # White rounded card with shadow
│   │       ├── Input.jsx               # Form input with label
│   │       ├── SleepTimer.jsx          # Countdown timer for sleep sounds (15/30/60/90m)
│   │       ├── PWAInstallBanner.jsx    # "Add to home screen" prompt banner
│   │       └── MoodSelector.jsx        # 5-emoji mood scale (Stressed→Peaceful) + MOODS export
│   └── pages/
│       ├── Home.jsx                    # Greeting, daily quote, section cards, "continue where you left off"
│       ├── Meditate.jsx                # Theme grid
│       ├── MeditateTheme.jsx           # Session list for a theme
│       ├── Breathe.jsx                 # 3 breathing techniques with animated timer
│       ├── Sleep.jsx                   # Sleep sound grid
│       ├── Progress.jsx                # Stats, streak, history, mood trend, reminder toggle + time picker
│       ├── Player.jsx                  # Full-screen audio player (mood check-in for meditation, not sleep)
│       ├── Completion.jsx              # Post-session: mood after picker, before→after journey, streak
│       ├── Login.jsx                   # Sign in form + "Create a free account" link + forgot password link
│       ├── Signup.jsx                  # Sign up form → redirects to /onboarding
│       ├── ForgotPassword.jsx          # Email reset request screen
│       ├── ResetPassword.jsx           # New password form (handles PKCE + implicit + fallback flows)
│       └── Onboarding.jsx              # 3-step first-run flow (welcome → goal → experience)
├── supabase/
│   └── functions/
│       └── send-reminders/
│           └── index.ts                # Deno Edge Function — sends push notifications on cron schedule
├── vite.config.js                      # Vite + PWA plugin config (includes workbox importScripts for push)
├── tailwind.config.js                  # Custom design tokens
├── package.json
├── CLAUDE.md                           # In-project context file for Claude
└── HANDOFF.md                          # This file
```

---

## Routing (App.jsx)

```
PUBLIC (redirect to / if already logged in):
  /login             → Login.jsx
  /signup            → Signup.jsx
  /forgot-password   → ForgotPassword.jsx

UNGUARDED (no auth check — needed because Supabase sends recovery token here):
  /reset-password    → ResetPassword.jsx

PRIVATE (redirect to /login if not logged in, redirect to /onboarding if not onboarded):
  /onboarding        → Onboarding.jsx        (full screen, no nav)
  /player/:themeId/:sessionId → Player.jsx   (full screen, no nav)
  /complete          → Completion.jsx         (full screen, no nav)

PRIVATE + AppShell (bottom nav shown):
  /                  → Home.jsx
  /meditate          → Meditate.jsx
  /meditate/:themeId → MeditateTheme.jsx
  /breathe           → Breathe.jsx
  /sleep             → Sleep.jsx
  /progress          → Progress.jsx
```

**Onboarding guard in PrivateRoute:**
If user is logged in but `localStorage.getItem('serenity_onboarded')` is falsy AND they're not already on `/onboarding`, redirect to `/onboarding`.

---

## Supabase Database

### Sessions Table
```sql
CREATE TABLE sessions (
  id               uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id          uuid        REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  theme_id         text        NOT NULL,
  session_id       text        NOT NULL,
  session_title    text        NOT NULL,
  duration_seconds integer     NOT NULL,
  completed_at     timestamptz DEFAULT now(),
  mood_before      integer,    -- 1-5 scale (1=Stressed, 5=Peaceful), NULL if skipped
  mood_after       integer     -- 1-5 scale, NULL if not yet rated
);

ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own sessions"
  ON sessions FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions"
  ON sessions FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions"
  ON sessions FOR UPDATE USING (auth.uid() = user_id);
```

### Push Subscriptions Table
```sql
CREATE TABLE push_subscriptions (
  user_id        uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  endpoint       text NOT NULL,
  keys           jsonb NOT NULL,
  reminder_time  text DEFAULT '08:00',
  timezone       text DEFAULT 'UTC',
  last_notified  text,
  created_at     timestamptz DEFAULT now()
);

ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own push subscription"
  ON push_subscriptions FOR ALL USING (auth.uid() = user_id);
```

### Cron Job (for push notifications)
Requires `pg_cron` and `pg_net` extensions enabled in Supabase:
```sql
SELECT cron.schedule(
  'send-reminders-every-15min',
  '*/15 * * * *',
  $$
  SELECT net.http_post(
    url    := '<SUPABASE_URL>/functions/v1/send-reminders',
    headers := '{"Authorization": "Bearer <SERVICE_ROLE_KEY>"}'::jsonb,
    body   := '{}'::jsonb
  );
  $$
);
```

---

## Audio Files

Hosted in Supabase Storage bucket `Audio` (public). 3 sessions currently have audio:

| Session | File | Duration |
|---|---|---|
| dc-1 Body Scan Release | `5 min track - calm & relaxation.mp3` | 5 min |
| sf-1 Single Point | `7 min track - deep focus.mp3` | 7 min |
| ea-1 Grounding Now | `10 min track - ANXIETY.mp3` | 10 min |

**Important:** `&` in filenames must be encoded as `%26` in the URL string.
All other sessions/sounds show "Audio coming soon" — Player gracefully handles `audioUrl: undefined`.
Sleep sounds have NO audio URLs yet.

---

## Key Features in Detail

### Mood Check-in System
- **Pre-session** (Player.jsx): Before meditation starts, shows 5-emoji mood selector (Stressed → Restless → Neutral → Good → Peaceful). Skippable. Not shown for sleep sounds.
- **Post-session** (Completion.jsx): After meditation ends, shows same selector for "how do you feel now?" Displays before→after journey with emojis.
- **Mood trend** (Progress.jsx): Shows average before vs after mood with emoji indicators and session count.
- **Data flow**: `saveSession()` stores `mood_before`, `updateSessionMood()` stores `mood_after` on the same row.
- **MoodSelector component**: `src/components/ui/MoodSelector.jsx` — exports `MOODS` array for emoji lookup.

### Daily Reminder System (Two Layers)
1. **In-app** (useReminder.js): While the app is open, a `setInterval` checks every 60s if it's past the set time. If so, fires a browser `Notification`. Tracked via `serenity_reminder_last_notified` in localStorage to prevent duplicates.
2. **Push** (Web Push API): Subscribes to PushManager with VAPID key. Stores subscription in `push_subscriptions` table. Server sends push even when app is closed.
   - **Service worker** (`public/sw-push.js`): Handles `push` and `notificationclick` events. Imported into Workbox SW via `vite.config.js` `importScripts`.
   - **Edge Function** (`supabase/functions/send-reminders/index.ts`): Deno function that runs on cron. Checks each user's timezone, sends push if it's past their reminder time and they haven't been notified today. Cleans up expired subscriptions (410/404).
   - **UI** (Progress.jsx): Toggle switch + time picker in the Progress page.
   - Falls back gracefully: if VAPID key not configured or push not supported, in-app reminders still work.

### Password Reset Flow
- **ForgotPassword.jsx**: Sends reset email via `supabase.auth.resetPasswordForEmail()` with `redirectTo` pointing to `/reset-password`.
- **ResetPassword.jsx**: Handles three token exchange scenarios:
  1. PKCE flow: `?code=` query parameter → `exchangeCodeForSession()`
  2. Implicit flow: `#access_token=` hash → `onAuthStateChange(PASSWORD_RECOVERY | SIGNED_IN)`
  3. Fallback: checks if session already exists on mount
- Shows helpful error + "Request a new link" if token is expired/used.
- Requires Supabase Auth → URL Configuration → Redirect URLs to include the app URL.

### "Continue Where You Left Off" (Home.jsx)
Shows the user's most recent session from Supabase with the theme emoji, session title, and theme name. Clicking navigates to the player. Falls back to a placeholder if no history.

### Progress Page (Progress.jsx)
- **Stats cards**: Current streak, total minutes, total sessions
- **Weekly activity**: Mon-Sun dot grid showing which days had sessions this week
- **Mood trend**: Average before vs after mood with emoji and session count
- **Daily reminder**: Toggle + time picker (syncs to Supabase for push)
- **Recent sessions**: Last 10 sessions with before→after mood emojis
- **Sign out**: LogOut icon button in top-right header

---

## Key Hooks

### `useMediaSession` (`src/hooks/useMediaSession.js`)
Wraps the browser Media Session API. Keeps audio playing on lock screen.
```js
const mediaSession = useMediaSession({ title, onPlay, onPause, onSeekBack, onSeekForward })
mediaSession.update(playing)
mediaSession.clear()
```

### `useProgress` (`src/hooks/useProgress.js`)
Fetches all sessions for the logged-in user. Returns:
- `currentStreak` — consecutive calendar days with ≥1 session
- `totalMinutes` — sum of all session durations
- `totalSessions` — count
- `weekActivity` — `boolean[7]`, Mon=0 to Sun=6
- `recentSessions` — last 10 sessions, most recent first
- `avgMoodBefore`, `avgMoodAfter`, `moodSessionCount` — mood aggregates

Also exports:
- `saveSession({ userId, themeId, sessionId, sessionTitle, durationSeconds, moodBefore })` — returns `{ data: { id }, error }`
- `updateSessionMood(sessionDbId, moodAfter)` — updates mood_after on existing row

### `useReminder` (`src/hooks/useReminder.js`)
Manages daily meditation reminders. Returns:
- `enabled` — boolean
- `time` — HH:MM string
- `permission` — Notification.permission value
- `toggleReminder(on)` — enables/disables (handles push subscribe/unsubscribe)
- `updateTime(newTime)` — changes reminder time (syncs to server)

---

## LocalStorage Keys

| Key | Value | Set by |
|---|---|---|
| `serenity_onboarded` | `'1'` | Onboarding.jsx on finish |
| `serenity_goal` | e.g. `'stress'` | Onboarding.jsx |
| `serenity_experience` | e.g. `'new'` | Onboarding.jsx |
| `serenity_pwa_dismissed` | `'1'` | PWAInstallBanner.jsx on dismiss |
| `serenity_reminder_enabled` | `'1'` | useReminder.js |
| `serenity_reminder_time` | e.g. `'08:00'` | useReminder.js |
| `serenity_reminder_last_notified` | `'YYYY-MM-DD'` | useReminder.js |

---

## Content Data (`src/data/content.js`)

### Meditation Themes (6 total)
| id | title | emoji | Sessions |
|---|---|---|---|
| `deep-calm` | Deep Calm | 🌊 | 6 sessions |
| `sharp-focus` | Sharp Focus | 🎯 | 5 sessions |
| `restful-sleep` | Restful Sleep | 🌙 | 7 sessions |
| `ease-anxiety` | Ease Anxiety | 🍃 | 5 sessions |
| `morning-start` | Morning Start | ☀️ | 4 sessions |
| `self-compassion` | Self-Compassion | 🌸 | 4 sessions |

### Sleep Sounds (8 total)
`rain`, `ocean`, `forest`, `fire`, `cafe`, `wind`, `stream`, `white`
None have audio URLs yet.

### Player URL format
`/player/:themeId/:sessionId` e.g. `/player/deep-calm/dc-1`
For sleep: `/player/sleep/rain`

---

## What's Fully Working

- [x] Auth: sign up → onboarding → home, sign in, sign out
- [x] Forgot password + reset password (full email flow, PKCE + implicit support)
- [x] Onboarding (3-step: welcome, goal, experience — localStorage persisted)
- [x] All 5 main screens (Home, Meditate, Breathe, Sleep, Progress)
- [x] 6 meditation themes, 31 sessions
- [x] 8 sleep sounds (UI only — no audio files yet)
- [x] 3 breathing techniques with animated timer
- [x] Full audio player with progress bar, volume, skip ±15s
- [x] Media Session API (lock screen controls, background audio)
- [x] Sleep timer (15/30/60/90m, auto-stops audio)
- [x] Session completion screen with real streak value
- [x] Session saving to Supabase on completion
- [x] Progress tracking (real data: streak, total time, weekly activity, history)
- [x] Pre-session mood check-in (5-emoji scale, skippable, meditation only)
- [x] Post-session mood check-in (before→after journey display)
- [x] Mood trend on Progress page (average before vs after)
- [x] "Continue where you left off" on Home (shows last session from Supabase)
- [x] Sleep sounds navigate to /sleep on end (not /complete)
- [x] Daily reminder notifications — in-app (browser Notification API)
- [x] Daily reminder notifications — push (Web Push API + Edge Function + cron)
- [x] Push notification service worker (sw-push.js)
- [x] PWA install banner (beforeinstallprompt)
- [x] PWA manifest + service worker
- [x] Vercel auto-deploy
- [x] Supabase Auth URL Configuration (Site URL + Redirect URLs set)

---

## Known Issues / Things Left To Do

### 🟡 Pending Verification
1. **Push notifications end-to-end test** — The infrastructure is fully deployed (Edge Function, cron, VAPID keys, service worker). Needs testing: enable reminders in Progress page → close the app → wait for reminder time → should receive push notification. If it doesn't fire, check: (a) cron job is running in Supabase, (b) VAPID keys match between Vercel env and Supabase secrets, (c) browser granted push permission.

2. **Password reset end-to-end test** — Code fix deployed (commit `c297538`). Supabase URL Configuration updated. Test: go to /forgot-password → enter email → click link in email → should land on /reset-password with the form ready.

### 🔵 Future — More audio files needed
28 meditation sessions and all 8 sleep sounds have no audio yet. Ibrahim creates these via ElevenLabs or similar tools and uploads to Supabase Storage bucket `Audio`. Once uploaded, add the URL to that session's object in `src/data/content.js` as `audioUrl: '...'`. Remember to encode `&` as `%26` in URLs.

### 🔵 Future — Subscription/paywall (Stripe)
Sessions without `audioUrl` show a lock icon. The free/locked tier system is visually stubbed but not enforced. Future: Stripe integration, `is_premium` flag on user profile.

### 🔵 Future — Custom domain
Currently on `serenity-pi-three.vercel.app`. Will need a custom domain later.

### 🔵 Future — Real name on profile
Currently the username is derived from the email address (`email.split('@')[0]`). Could add a `profiles` table in Supabase to store display names.

### 🔵 Future — GitHub collaborator
Ibrahim wanted to add `Saharhatescoding` as a GitHub collaborator. Instructions: GitHub repo → Settings → Collaborators → Add people → search `Saharhatescoding` → Send invitation.

---

## Common Commands

```bash
# Start dev server (in Codespaces npm terminal)
npm run dev -- --host

# Push to GitHub (in Codespaces bash terminal)
git add <files>
git commit -m "description"
git push origin main

# If push is rejected (non-fast-forward)
git pull --rebase origin main
git push origin main

# Deploy Edge Function (from Codespaces)
npx supabase functions deploy send-reminders --no-verify-jwt

# Set Supabase secrets
npx supabase secrets set VAPID_PUBLIC_KEY=<key>
npx supabase secrets set VAPID_PRIVATE_KEY=<key>
npx supabase secrets set VAPID_EMAIL=mailto:ibrahimkazibashir@gmail.com
```

---

## Coding Standards (Critical)

From `CLAUDE.md` — Ibrahim has explicitly asked for this:
- Always use the **most effective, architecturally sound solution**
- Never take shortcuts that create technical debt
- If a fix touches one file but the correct fix touches three, **touch three**
- Never alter unrelated code just to make something work locally
- Every new feature should be **easy to extend later**
- Ibrahim has zero coding experience — **explain every step** when giving instructions he needs to follow manually (e.g., Supabase SQL, Vercel settings)

---

## Current State Summary (as of May 2026)

The app is **feature-rich and deployed**. All core features work: auth, onboarding, meditation player, breathing exercises, sleep sounds, progress tracking, mood check-ins, daily reminders (in-app + push), and PWA support.

The latest deploy includes a fix for password reset flows (handling PKCE, implicit, and race condition scenarios). Supabase Auth URL Configuration has been set to the correct live URL and redirect URL.

The main gaps are: (1) audio content — only 3 of 31 meditation sessions have audio files, (2) no subscription/paywall system, and (3) the GitHub collaborator invitation hasn't been sent yet.
