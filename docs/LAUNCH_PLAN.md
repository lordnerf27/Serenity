# Serenity — 30-Day Launch Plan (v2, DRAFT for review)

**Today:** Sun 15 Nov 2026 · **Target launch:** Tue 15 Dec 2026
**Platforms:** iPhone (App Store) + Android (Google Play) only. **No web app.**
**Status:** Draft. Not yet in Linear.

Owner key: **C** = Claude · **I** = Ibrahim · **S** = Sahar · **C→I** = Claude prepares, Ibrahim approves/clicks
Priority: **P0** = launch blocker · **P1** = should ship at launch · **P2** = cut first

---

## 1. Decisions log

| # | Decision | Answer (15 Nov) |
|---|---|---|
| D1 | Platforms | iPhone + Google Play only. No web app. A small marketing website is still required (privacy policy, terms, support, account-deletion page, landing page). |
| D2 | Name | Claude shortlist → Ibrahim picks (see §2) |
| D3 | Money | 7-day free trial, then subscription. In-app purchases via Apple/Google billing, managed through RevenueCat. |
| D3b | Store accounts | Personal accounts for now. Business will be registered in Canada later; apps can be transferred to the business accounts then. |
| D4 | Voice | ElevenLabs (account already exists) |
| D5 | Music | Suno (account already exists) — confirm the plan includes commercial rights |
| D6 | Audio hosting | Cloudflare R2 |
| D7 | Team | Sahar is in. Shared notes live in the GitHub repo (see §6) |
| D8 | Dev setup | Done 15 Nov: Node.js 26 + npm 11 + ffmpeg 9 installed on Ibrahim's PC |
| D9 | Budget | ~$100–190 approved |
| D10 | Themes | 5 themes approved "for now" (see §4) |
| D11 | App technology | **Rebuild as a native app with Expo (React Native) + TypeScript** (approved 15 Nov). ElevenLabs + Suno are on paid plans. |

---

## 2. Name shortlist (domains checked 15 Nov)

Both .com and .app free: **Hushloops · Mellowtape · Calm Cassette · Lofi Lull · Tapecalm · Lofi Rest · Lowkey Calm · Lofi Still · Lofi Retreat · Lofi Breathe**
.app only (.com taken): Hushbeat · Calmtape · Slowtape · Moodtape · Hushtape · Driftbeat

Before buying: search App Store + Google Play + Instagram/TikTok/YouTube for the name, and run a quick trademark search (CIPO Canada + USPTO).

---

## 3. App technology (D11)

The current app is a website (PWA). For a store-only app there are two routes:

| | **Expo / React Native (recommended)** | Capacitor (wrap current site) |
|---|---|---|
| Background audio + lock-screen controls | Native, reliable — the core of a meditation/sleep app | Runs in a web view; known iOS issues when the screen locks |
| Apple review | Normal native app | "Website in a wrapper" rejections are common |
| Build iPhone app without a Mac | Yes — Expo's cloud build (EAS) + submit to App Store | Needs a Mac or a paid/limited cloud Mac |
| Subscriptions + free trial | RevenueCat SDK, well supported | Supported via plugin |
| Daily reminders | Scheduled on the phone — no server, cron or push keys needed | Needs native push setup |
| Cost | Rewrite the UI (~2,500 lines; we're redesigning every screen anyway). Supabase backend, data model and logic carry over | Reuses current code |

**Recommendation: Expo + TypeScript.** It's the architecturally correct choice for an audio-first store app, and because the redesign touches every screen anyway, the extra cost of rebuilding is small. The current PWA is retired at launch.

---

## 4. Content plan — 5 themes × 10 tracks = 50 tracks

Every track = ElevenLabs voice over a Suno lo-fi bed. Average ≈ 9–10 min → ~7.5 h of finished audio.

**Stress Relief:** Two-Minute Exhale (3) · Drop the Shoulders (5) · Box Breathing Beat (5) · Soft Landing (7) · Rainy Window Reset (8) · Body Scan Release (10) · Let It Be Heavy (10) · Untangle the Day (12) · Slow Tape (15) · Deep Unwind (20)

**Study Mode (students):** Pomodoro Break Reset (3) · Before You Open the Book (5) · Brain Fog Clear (5) · After the Exam (6) · Exam Morning Calm (7) · Procrastination Unstuck (8) · Night Before the Exam (10) · Focus Anchor (10) · Library Hush (12) · Late-Night Study Wind-Down (15)

**Work Mode (people who work a lot):** Pre-Meeting Reset (3) · Inbox Overload (5) · Hard Conversation Prep (5) · Desk Stretch & Breathe (6) · Close the Laptop (8) · Burnout Check-In (10) · Lunch Break Recharge (10) · Commute Home Decompress (12) · Deep Work Primer (12) · End-of-Day Shutdown (15)

**Anxiety Ease:** Panic Wave SOS (3) · 5-4-3-2-1 Grounding (5) · Social Anxiety Prep (6) · Heartbeat Settle (7) · Racing Thoughts (8) · Grounding Now (10) · Worry Shelf (10) · Safe Place (12) · Letting Thoughts Pass (15) · 3 a.m. Mind (15)

**Calm Mind & Weekend Reset:** Coffee & Calm (5) · Gratitude Groove (7) · Clear the Week (8) · Do Nothing, Well (10) · Golden Hour (10) · Saturday Slow Morning (10) · Sunday Reset (12) · Evening Unwind (15) · Weekend Walk (15) · Weightless (20)

**Plus:** 8 sleep ambience loops (P1). **Cut line:** 30 tracks at launch, +5/week after.

---

## 5. Timeline

| Week | Dates | Focus | Milestone |
|---|---|---|---|
| W1 | 16–22 Nov | Accounts, name, Expo app skeleton, backend schema, audio pipeline + **2 pilot tracks**, shared-notes system | Pipeline proven; Apple + Google accounts approved |
| W2 | 23–29 Nov | Player, catalog, listening tracking, auth; **first 20 tracks**; **first Android build to 12+ closed testers by ~27 Nov**; TestFlight build | 14-day Play clock running |
| W3 | 30 Nov–6 Dec | Redesigned screens, library/history, profile, subscriptions + 7-day trial, reminders; **remaining 30 tracks** | Feature complete |
| W4 | 7–13 Dec | QA on real phones, store listings, review submission (**submit to Apple by ~9 Dec**), marketing batch. Content freeze 10 Dec, code freeze 11 Dec | Both stores approved |
| 🚀 | **Tue 15 Dec** | Release on both stores + socials | Live |
| W5+ | 16 Dec → | Monitor, fix, transfer apps to Canadian business when ready | — |

---

## 6. Shared notes with Sahar (GitHub)

- **Linear** = the single source of truth for *tasks* (who, what, when).
- **GitHub repo `docs/`** = the single source of truth for *knowledge*:
  - `docs/STATUS.md` — live project state: what's done, in progress, blocked. Every Claude session (Ibrahim's or Sahar's) updates it at the end of a work session and commits.
  - `docs/DECISIONS.md` — numbered decision log (date, decision, why). Never edited, only appended.
  - `docs/LAUNCH_PLAN.md` — this plan.
  - `docs/content/` — content bible, scripts, licence sheet.
  - `CLAUDE.md` — rules + architecture for any Claude working in the repo (replaces the outdated HANDOFF.md).
- Each person/Claude works on a **branch**, opens a **pull request**, and the other side can review before merging to `main`. Linear issue IDs go in branch names so Linear links them automatically.
- Sahar must accept the GitHub collaborator invite (still pending from May).

---

## 7. Task list

### A. Accounts & setup (W1)
| ID | Task | Owner | Pri | Wk |
|---|---|---|---|---|
| A1 | ~~Install Node.js + ffmpeg~~ (done 15 Nov) | C | P0 | W1 |
| A2 | Pick the name from the shortlist; check stores, socials, trademarks | C→I | P0 | W1 |
| A3 | Buy domain (.com + .app if available) | I | P0 | W1 |
| A4 | **Apple Developer Program — personal ($99/yr)**; enrolment can take 1–2 days | I | P0 | W1 |
| A5 | **Google Play developer account — personal ($25)**; ID verification can take days | I | P0 | W1 |
| A6 | Create accounts: Expo (free), RevenueCat (free), Cloudflare (R2), Resend, Sentry, PostHog | I (C guides) | P0 | W1 |
| A7 | Confirm ElevenLabs + Suno plans include commercial use; API key into local `.env` | I | P0 | W1 |
| A8 | Set up Apple + Google paid-app agreements, tax forms and bank details (needed for subscriptions) | I (C guides) | P0 | W1–W2 |
| A9 | Recruit 15–20 testers (mix of iPhone + Android; ≥12 Android for Play closed test) | I | P0 | W1–W2 |
| A10 | Set up Linear project, milestones, labels; import tasks | C | P0 | W1 |
| A11 | Re-invite Sahar to GitHub; Sahar accepts; add Sahar to Linear | I+S | P0 | W1 |

### B. Foundations (W1)
| ID | Task | Owner | Pri | Wk |
|---|---|---|---|---|
| B1 | Sync local repo with GitHub; clean up (`supabase/.temp`, outdated HANDOFF.md → archive) | C | P0 | W1 |
| B2 | Shared-notes system: `docs/STATUS.md`, `docs/DECISIONS.md`, updated `CLAUDE.md`, branch + PR workflow | C | P0 | W1 |
| B3 | New Expo + TypeScript app in the repo (`app/`): Expo Router, NativeWind (lo-fi design tokens), ESLint/Prettier, tests | C | P0 | W1 |
| B4 | GitHub Actions CI: type-check + lint + test on every PR | C | P0 | W1 |
| B5 | EAS Build + Submit configured for iOS and Android | C→I | P0 | W1–W2 |
| B6 | Supabase migrations folder as the source of truth for all database changes | C | P0 | W1 |
| B7 | Upgrade Supabase to Pro (no 7-day pausing) | I | P1 | W3 |
| B8 | Sentry crash reporting + PostHog analytics in the app | C | P1 | W2 |
| B9 | Resend as email sender + branded confirm/reset emails (reset link opens the app) | C→I | P0 | W2 |

### C. Backend & data (W1–W2)
| ID | Task | Owner | Pri | Wk |
|---|---|---|---|---|
| C1 | Schema: `themes`, `tracks` (title, description, duration, audio key, cover, credits, sort order, published, premium) | C | P0 | W1 |
| C2 | `profiles` table (name, persona, onboarding done, reminder settings) | C | P0 | W1 |
| C3 | `plays` table: one row per listen — start, last position, seconds listened, completed | C | P0 | W2 |
| C4 | `subscriptions`/entitlements synced from RevenueCat webhook (Edge Function) | C | P0 | W3 |
| C5 | Cloudflare R2 bucket + signed audio URLs (only subscribers/trial users can stream) | C→I | P0 | W2 |
| C6 | Account deletion function (deletes user + all data) | C | P0 | W3 |
| C7 | Security review: all RLS policies, retire old web-push function + cron | C | P1 | W3 |

### D. App features & UI/UX (W2–W3)
| ID | Task | Owner | Pri | Wk |
|---|---|---|---|---|
| D1 | UX design pass: screen map, wireframes, lo-fi visual style (reviewed with Ibrahim before building) | C→I | P0 | W1 |
| D2 | Auth: email sign up/in, password reset, Sign in with Apple (+ Google if we add it) | C | P0 | W2 |
| D3 | Onboarding: "What brings you here?" (student / work / anxiety / stress / just relax) → personalised home; trial offer at the end | C | P0 | W3 |
| D4 | Native audio engine: background play, lock-screen + headphone controls, sleep timer | C | P0 | W2 |
| D5 | Mini-player that keeps playing while browsing + full-screen player with looping lo-fi visual | C | P0 | W2 |
| D6 | Catalog: Home, Explore (themes → tracks), Sleep, breathing exercises | C | P0 | W2–W3 |
| D7 | **Listening tracking**: progress saved every ~15s + on pause/close; resume where you left off | C | P0 | W2 |
| D8 | **Library**: listening history, favourites, recently played | C | P0 | W3 |
| D9 | **Stats**: total minutes, streak, weekly chart, top themes, most-played, per-theme progress (4/10) | C | P0 | W3 |
| D10 | Mood check-in before/after (carry over from current app) | C | P1 | W3 |
| D11 | **Paywall + 7-day free trial** (RevenueCat), restore purchases, manage subscription link | C | P0 | W3 |
| D12 | Daily reminders (scheduled on the phone) | C | P1 | W3 |
| D13 | Profile & settings: name, password, reminders, subscription, sign out, **delete account** | C | P0 | W3 |
| D14 | Empty/loading/offline/error states, accessibility, app icon + splash screen | C | P1 | W4 |
| D15 | Offline downloads of tracks | C | P2 | W5+ |
| D16 | Monthly "your month in calm" shareable recap | C | P2 | W5+ |

### E. Audio production (W1–W3)
| ID | Task | Owner | Pri | Wk |
|---|---|---|---|---|
| E1 | Content bible: tone, script template, pacing rules, safe wording for anxiety content | C→I | P0 | W1 |
| E2 | Voice audition: 4–5 ElevenLabs voices on the same 60s sample; pick main voice | C→I | P0 | W1 |
| E3 | Suno: 15–20 loopable lo-fi beds (70–85 BPM, no vocals); licence sheet entry per file | C→I | P0 | W1–W2 |
| E4 | Audio pipeline (scripted): voice segments → timed pauses → loop music → auto-duck → fades → loudness -16 LUFS → export → upload to R2 → write metadata | C | P0 | W1 |
| E5 | **Pilot: 2 finished tracks; Ibrahim signs off on the sound** | C→I | P0 | W1 |
| E6–E10 | Scripts for the 5 themes (10 each), reviewed in batches | C→I | P0 | W1–W2 |
| E11 | Produce tracks — Themes 1 & 2 (20) | C | P0 | W2 |
| E12 | Produce tracks — Themes 3–5 (30) | C | P0 | W3 |
| E13 | Listening QA of every track; fixes re-rendered | I (+S) | P0 | W2–W3 |
| E14 | Cover art: 5 theme covers + 50 track covers, consistent style | C→I | P1 | W3 |
| E15 | 8 sleep ambience loops | C | P1 | W3 |
| E16 | Publish all tracks; content freeze 10 Dec | C | P0 | W4 |

### F. Release & compliance (W2–W4)
| ID | Task | Owner | Pri | Wk |
|---|---|---|---|---|
| F1 | Website on the domain: landing page, privacy policy, terms, support, account-deletion page, "not medical advice" | C→I | P0 | W2 |
| F2 | First Android build → Play closed testing, 12+ testers opted in by ~27 Nov | C→I | P0 | W2 |
| F3 | First iPhone build → TestFlight for testers | C→I | P0 | W2 |
| F4 | Subscription products + 7-day trial set up in App Store Connect + Play Console, linked in RevenueCat | C→I | P0 | W3 |
| F5 | Store listings: name, subtitle, description, keywords, screenshots, preview video | C→I | P0 | W3–W4 |
| F6 | App privacy (Apple) + Data safety (Google) forms, content rating, age rating | C→I | P0 | W3 |
| F7 | Tester feedback round → triage → fixes | C+I+S | P0 | W3 |
| F8 | QA test plan on real iPhone + Android phones; bug bash | C+I+S | P0 | W4 |
| F9 | Submit to App Store review (~9 Dec); apply for Play production access (after 14 days) | I | P0 | W4 |
| F10 | Launch-day monitoring checklist (crashes, sign-ups, purchases, audio errors) | C | P1 | W4 |
| F11 | Retire the old PWA (redirect old URL to the website) | C | P1 | Launch |
| F12 | Transfer apps to Canadian business accounts once registered | I | P2 | Later |

### G. Marketing (W1–launch)
| ID | Task | Owner | Pri | Wk |
|---|---|---|---|---|
| G1 | Brand kit: logo, colours, fonts, voice, bios | C→I | P0 | W1 |
| G2 | Claim handles: Instagram, TikTok, YouTube (+ X optional) | I | P0 | W1 |
| G3 | Landing page waitlist ("get notified at launch") | C | P0 | W1–W2 |
| G4 | Content strategy: 3 pillars (study lo-fi calm, anxiety SOS, work stress), cadence, hooks bank | C→S/I | P0 | W1 |
| G5 | Pick AI video tools; test 3 sample shorts | S (C helps) | P0 | W1 |
| G6 | Batch 30 faceless Shorts/Reels/TikToks before launch | S (C helps) | P0 | W2–W4 |
| G7 | Post daily from W2 | I/S | P0 | W2→ |
| G8 | Faceless YouTube long-form: full tracks over looping lo-fi visuals — 10 by launch | S (C helps) | P1 | W2–W4 |
| G9 | Launch-day plan: Reddit (follow each community's rules), Product Hunt, university groups, Facebook groups | C→I | P1 | W4 |
| G10 | Launch email to waitlist + pre-written launch posts | C→I | P1 | W4 |
| G11 | Tracking links per channel (which posts drive installs) | C | P1 | W3 |

---

## 8. Risks
| Risk | Mitigation |
|---|---|
| Rebuild + 50 tracks + 2 store reviews in 4 weeks | Pilot early; cut line of 30 tracks; code freeze 11 Dec; submit to Apple by 9 Dec |
| Play 14-day closed test | Early Android build to testers by ~27 Nov; later builds update the same test |
| Apple rejection | Native app, in-app account deletion, restore purchases, clear trial terms; buffer days 9–14 Dec |
| Payouts on personal accounts | Check Apple + Google payout support for Ibrahim's bank country during A8; transfer to Canadian business later |
| AI voice/music licence terms | Confirm plans in A7; licence sheet per file |
