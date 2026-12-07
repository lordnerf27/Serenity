# Status

Last updated: 2026-12-07 by Claude. Update at the end of every work session.

## Plain-English summary for Ibrahim
- The app's screens are designed on paper: every screen, how you move between them, and the look (colours, fonts, cover art style). Read `docs/design/README.md` and answer the 5 quick questions at the end.
- The rulebook for meditation scripts is written: tone of voice, structure, pacing and safe wording for anxiety. See `docs/content/BIBLE.md`.
- The first 10 meditation scripts (Stress Relief) are drafted and ready for you to read in `docs/content/scripts/stress-relief/`.
- The machine that turns a script into a finished track is built and tested. For now it uses a stand-in "voice" (noise), because the real voice needs your ElevenLabs key.
- **The database changes are live** (7 Dec). Your Supabase project now has the three new tables for the catalog, the listening history and the play log, and six new columns on your profile for the onboarding answers and reminder settings. Nothing was dropped and no data was touched; the old web app still works. The app does not read from them yet — the catalog tables are empty until the real tracks are loaded into them.
- **The app now has real screens.** Four tabs along the bottom (Home, Explore, Sleep, You), the Explore grid of five themes, and a theme page listing the ten Stress Relief tracks. Titles are in the rounded font you picked. Sleep and You say what is coming, because they need things not built yet. Nothing is faked: anything needing your listening history, your sign-in or the player is left out rather than filled with made-up numbers.
- **The player works.** Tap any track and it plays for real: a bar above the tabs that keeps playing while you browse, and a full screen with the cover, a progress bar you can drag, skip back/forward 15 seconds, and a sleep timer. It keeps playing when the screen locks. No track has its own recording yet, so it plays one real track from the old app and says on screen that it is a stand-in.
- **You can sign in now.** Welcome, create an account, sign in, "forgot my password", and a
  screen for setting a new one that opens when you tap the link in the email. Signing out is on
  the You tab. The app no longer lets you at the tabs until you are signed in.
- **The app asks why you came.** After your first sign-in: one question (studying, work,
  anxiety, stress, just relax), then the free-trial offer. Home then leads with the theme that
  matches your answer. The prices on the offer screen are examples and say so on screen — real
  ones come from Apple and Google once payments are connected.
- **The sleep timer now fades out, and the phone shows what is playing.** Set a timer and the
  sound eases away over the last ten seconds instead of stopping dead — the same fade the tracks
  themselves end with. The track title and theme now appear on your lock screen with play, pause
  and 15-second skip buttons, which also makes the headphone and car controls work. On Android
  this is what keeps a long track playing in the background at all. It is written and checked as
  far as a computer can check it, but nobody has seen it on a phone yet.
- **There is a breathing exercise.** Three patterns (simple, box, 4-7-8) with a circle that
  grows and shrinks at the pace to breathe at, the instruction in words, and a count of whole
  breaths. If your phone has "reduce motion" on, the circle holds still and the words carry it.
- **Explore can filter by length.** Under the five themes there are now three chips — up to 5
  minutes, 6–10, 11+ — and picking one lists every track that length, shortest first, whatever
  theme it belongs to. For when you know how long you have rather than what you want.
- **You can set a daily reminder.** After the first question, onboarding now asks "Want a gentle
  daily nudge?" with a time, and Settings has the same switch. The phone itself delivers it, so
  nothing is emailed to you and no server has to be running. It never asks for notification
  permission out of nowhere — only right after you turn the reminder on. Written and checked as
  far as a computer can; no notification has actually arrived on a phone yet.
- **Settings works, as far as it can.** Your name (which Home now greets you by), the email
  your account is under, changing your password, and signing out. The subscription
  and delete-account rows are not there yet — each needs something not built, and a button
  that does nothing is worse than no button.
- The screens are merged and pushed to GitHub. GitHub's own checks ran them on a clean machine and passed, and the old web app is still live and unaffected.
- You cannot open it on your phone yet — that needs an Expo account and a development build (MED-18).
- Next, without you: more scripts after your feedback on the first 10, and the screens that need listening history (your library, your stats) once there is history to show.
- Still parked until you have time: Apple and Google developer accounts, the Expo account, the ElevenLabs key, the database password. One new small one: a single setting in the Supabase dashboard so password-reset emails open the app (steps under "Waiting on Ibrahim"). Linear items waiting on your review are marked "In Review".

## Done
- MED-5 Node.js + ffmpeg on Ibrahim's PC (15 Nov)
- MED-15 Linear project, milestones, labels, tasks (15 Nov)
- MED-16 Repo synced and cleaned; old HANDOFF.md archived to `docs/archive/` (5 Dec)
- `profiles` table created in Supabase (5 Dec, see D13)
- MED-25 `themes` + `tracks`, MED-27 `plays`, MED-26 `profiles` columns — **applied to the live database 7 Dec** via `supabase db push` over the session pooler. Verified by reading the schema before and after: three tables added (`themes`, `tracks`, `plays`), six columns added to `profiles`, nothing dropped, RLS on all six tables, 6 policies became 11, migration history now records all three. The legacy web app still serves (HTTP 200) and `sessions` still reads.
- `app/.env` created locally (7 Dec) with the project URL and the public anon key read from the deployed legacy web app's own bundle, then checked against Supabase (HTTP 200). It is gitignored and never committed. Replace it with the current publishable key from Project Settings → API Keys if you would rather.

## In review (waiting on Ibrahim)
- MED-32 UX design pass — `docs/design/README.md`: screen map (4 tabs: Home, Explore, Sleep, You), text wireframes for every screen, visual style (colour usage with checked contrast ratios, type, spacing, motion, icons, cover art per theme). Section 4 lists 5 decisions for Ibrahim.
- MED-48 Content bible — `docs/content/BIBLE.md`: voice, four-part structure, script file format with `[N]` pause markers, pacing and word budgets, avoid-list, safe wording for anxiety/panic, theme tone notes, review checklist.
- MED-53 Stress Relief scripts (10) — `docs/content/scripts/stress-relief/`. All pass the pipeline's format check; estimated runtimes within 5% of target; the 20-min track built end-to-end (20:11, −16.2 LUFS). Three tracks are below the bible's word ranges (they lean on silence); the pilot decides. `bed: tbd` until music beds exist.

## In progress
- MED-37 Catalog screens — **done so far**: the four-tab shell (`expo-router/tabs`), Home, Explore, the theme page, Nunito + Inter loaded behind the splash screen, a shared type scale in `src/components/text.tsx`, and `src/data/catalog.ts` holding the ten real Stress Relief tracks in the shape of the `themes`/`tracks` tables. `npm run check` green (typecheck, lint, 18 tests); both bundles export; the five font faces were verified present in the export by content hash. **Length filters are now built** (`867d28b`): three bands in `src/data/length-bands.ts`, every track in exactly one of them, listed across themes shortest first. The labels read "Up to 5 min" / "6–10 min" / "11+ min" rather than the wireframe’s "3–5 / 6–10 / 12+", which described today’s shortest and longest tracks rather than the bands. **Remaining**: Sleep list (needs MED-62), per-track progress (needs MED-38, blocked — see "Not next" above), and reading from Supabase instead of the placeholder module (same blocker). Track rows became pressable with MED-36. The Breathe screen is **done** (`5cb3fad`): three patterns in `src/breathe/patterns.ts`, whose timing is derived from a timestamp rather than counted up, so a hold does not drift; the circle is animated with React Native's own `Animated` off the JS thread, and Reduce Motion is honoured. Home has the wireframe's "Need a minute?" entry. Missing: the light haptic tap at the end of a cycle (needs expo-haptics and a real phone to judge).
- MED-36 Mini-player + full-screen player — **done** (`503b2e7`). `expo-audio` 58.0.12 behind one app-wide `PlayerProvider` (`app/src/player/`), so audio survives moving between screens. Mini-player is rendered as part of the tab bar, so it needs no guess at the bar's height. Full player is a modal: cover, draggable/tappable scrubber, ±15s, play/pause, sleep timer (10/20/30/45/60 min or end of track). Background + silent-mode playback on, `interruptionMode: 'doNotMix'`; the plugin's default microphone permission turned **off** — this app never records (D25). Sleep timer is measured in the track's own timeline, so pausing does not spend it. `npm run check` green (39 tests, was 18); expo-doctor 20/20; both bundles export. **Remaining**: the looping lo-fi visual behind the cover (MED-35 + MED-61), the favourite heart (needs MED-39), lock-screen/notification controls (MED-35), and real audio per track (MED-29). Not yet heard on a device.
- MED-33 Auth — **done** (`745a5f2`). Email + password through Supabase: welcome, sign up (with the "check your email" state, because the project requires confirmation), sign in, forgot password, and a set-a-new-password screen that a reset link opens the app on. `src/auth/` holds a context over the Supabase session plus three pure modules (field validation, Supabase's errors said in plain words, the reset-link parser). Routing is guarded centrally with `Stack.Protected` in the root layout, with one `destination` every guard redirects to. The Supabase client is now `null` rather than a throw when keys are missing (D26). Sign out sits on the You tab ahead of MED-44. **Remaining**: Sign in with Apple, split out to MED-87 (needs the Apple Developer account); the change-password and delete-account paths belong to MED-44/MED-30.
- MED-34 Onboarding — **done** (`da705d8`). Two steps after the first sign-in: "What brings you here?" (the five personas, skippable) and the trial offer. Answers now live in `profiles` (`d4dea38`, D33), with the device copy kept as a cache: a read hands back the device’s answers at once and reconciles with the server behind them, a write does not wait for the server, and where the server has answers the server wins. All of it inside `onboarding-store.ts`, exactly as that module promised. Home leads with the matching theme when that theme has tracks. **Remaining**: the reminder step from the wireframe, moved to MED-43 with the notifications; nothing else — writing the answers to `profiles` is done.
- MED-42 Paywall — **layout done** (`da705d8`) as the onboarding trial offer: benefits, yearly/monthly choice, and the footnote Apple requires (trial length, what is charged after, how to cancel). Copy lives in `src/paywall/plans.ts`. **Remaining**: real prices, the purchase itself, "Restore purchases" and a locked-track entry point — all of which need RevenueCat (MED-67); Terms and Privacy links need the documents (MED-75).
- MED-44 Settings — **partly done** (`83ecf5b`). Your name (read from and written to `profiles.display_name`; Home greets you by your first name), your email, change password, sign out. `src/profile/` holds the context over the row plus the pure name rules. The You tab is now a list of rows with Settings first. **Remaining**: subscription and restore purchases (MED-67), Support/Privacy/Terms (MED-75), delete account (MED-30), and the avatar emoji.
- MED-51 Audio pipeline — `content/pipeline/` (D17). `npm run build-track -- <script.md>`: script check → voice clips (cached) → narration with pauses → seamless bed loop → ducking, EQ, fades → master to −16 LUFS / ≤ −1.5 dBTP AAC → metadata JSON for the `tracks` table. `npm run check` green (typecheck + 6 tests incl. an end-to-end build). The **ElevenLabs voice is now built** (`53d95ec`): `--voice elevenlabs` calls the real API, reading its key and voice id from the gitignored `content/pipeline/.env` (template: `.env.example`), and is tested against an injected `fetch` so none of it costs credits. `npm run check` green (14 tests). Remaining: the key itself (MED-11) and the chosen voice (MED-49), upload to R2 (MED-29), write metadata to the database. Not yet judged by ear.
- MED-35 Native audio engine — **lock screen + sleep-timer fade built** (`0acb777`), in review rather than done because none of it has run on a phone. `src/player/lock-screen.ts` claims the lock screen on the first track (`setActiveForLockScreen`, then `updateLockScreenMetadata`, released on unmount) with the title, the theme and ±15 s controls, and no artwork until MED-61; `POST_NOTIFICATIONS` had to be added to `app.json` by hand, because expo-audio only adds it for background recording and Android 13+ shows no media notification without it. `src/player/sleep-fade.ts` fades the last ten seconds before the chosen time, pauses, then restores the volume (D32). `npm run check` green (111 tests, 11 new); both bundles export. **Remaining**: a development build, then a real phone — the lock screen appearing, the Android three-minute background limit, headphone and Bluetooth buttons, and call interruptions.
- MED-43 Daily reminders — **built** (`fd5a0cb`, D34), in review until a notification has arrived on a real phone. One daily local notification through `expo-notifications` 58.1.11: the choice is saved to `profiles` so a new phone keeps it, the schedule is held per device, and the two are reconciled when the row is read — the switch shows what the phone will actually do, not what the account asked for. The notification permission is only ever asked for after a deliberate tap: `scheduleDailyReminder` may ask and is reachable only from the onboarding button or the Settings switch, while `restoreDailyReminder`, which runs at launch, gives up instead (that is MED-43’s "sensible moment", enforced as two functions rather than a flag). Onboarding is now reason → reminder → trial, which is the wireframe’s own step 2, held back by D27 until there were notifications behind it. Time is picked with a ± 15-minute stepper rather than the platform wheel, which would need a native dependency nobody can look at yet. `npm run check` green (131 tests, 15 new); `expo-doctor` 20/20; both bundles export. **Remaining**: a development build, then checking a notification actually arrives, the dialog’s timing, and the Android channel in system settings.
- MED-17 Shared-notes system — docs done; waiting on Linear↔GitHub integration and `gh`.
- MED-18 Native app in `app/` — code done and verified (Expo SDK 58, Expo Router, TypeScript, NativeWind, encrypted Supabase session, Jest, ESLint + Prettier; `npm run check` green, iOS + Android bundles build). Remaining: run on a real phone via a development build (needs Expo account + Supabase key).
- MED-19 CI — `.github/workflows/app-ci.yml` runs `npm run check` in `app/` on PRs and pushes to main. **Confirmed working 7 Dec: runs #1 (7f6375e), #2 (dd121de) and #3 (d40fb68) all green on GitHub.** The audio pipeline now has its own workflow too (`pipeline-ci.yml`, `c8519a8`): it installs ffmpeg on the runner and runs the pipeline's typecheck and tests, including the end-to-end build, with no API keys — the tests use the stand-in voice, so a push costs no ElevenLabs credits. Branch protection is on as of 7 Dec and requires both checks; both workflows then lost their `paths:` filters (`b9700f7`, D31), because a required check that never runs is not a passing check, so a docs-only pull request could never have been merged. See the MED-88 warning under Waiting on Ibrahim.

## Next (Claude)
- After Ibrahim's feedback on the first batch: scripts for Study Mode (MED-54), Work Mode (MED-55), Anxiety Ease (MED-56), Calm Mind & Weekend Reset (MED-57).
- MED-61 cover art, now that the direction is decided (D28): pin down the one shared treatment first.

**Not next, and here is why** — checked 7 Dec, so that no future session starts down this path. *Seeding `themes` and `tracks` from `app/src/data/catalog.ts` and switching the app to read the catalog from Supabase* cannot be done honestly yet. `tracks.audio_key` is `not null` and no track has a recording (MED-29 needs the Cloudflare account), so every row would carry an invented key; and only the service role may write to those tables, which this machine does not have. The pipeline writes those rows from its own manifest once tracks exist, which is the right order. **MED-38 (resume where you left off) is blocked behind the same thing**: `plays.track_id` points at `tracks.id`, so there would be nothing to record a listen against.

## Waiting on Ibrahim
Linear shows these as not started; confirm in Linear if any are already done.

- ⚠️ **MED-88 — branch protection on `main` is currently bypassed, on purpose.** Ibrahim turned the
  ruleset on 7 Dec; it immediately blocked Claude's pushes, because required status checks apply to
  direct pushes and a fresh commit cannot already have passing checks. Ibrahim chose to add
  **Repository admin** to the ruleset's bypass list so work could continue. **That means the rule no
  longer stops what it was added to stop: a broken commit can still reach `main`.** The fix is the
  pull-request workflow in MED-88, which needs `gh` installed and signed in (one time) and the bypass
  removed afterwards. Raise this with Ibrahim in any session where it has not been done.
  Half of MED-88 is now done without him: both CI workflows lost their `paths:` filters (7 Dec, D31),
  so a pull request of any kind can now collect both required checks. Before that, a docs-only pull
  request could never have been merged even with the rule working as intended.
- Review: MED-32 design (5 questions), MED-48 content bible, MED-53 scripts. Four of the five design questions answered 7 Dec (D22): four tabs, paywall after onboarding, 5 free-forever tracks, rounded headings (Nunito) + Inter body. **All five design questions are now answered**: question 5 (cover art) answered 7 Dec — a mix of scenes and abstract covers, held together by one fixed treatment (D28). MED-61 is unblocked.
- Apple Developer account ($99/yr) and Google Play developer account ($25); both take days to approve
- Pick the app name from the shortlist (LAUNCH_PLAN.md §2); buy the domain
- Accounts: Expo, RevenueCat, Cloudflare (R2), Resend, Sentry, PostHog
- ElevenLabs API key (MED-11) and confirm ElevenLabs + Suno plans include commercial use
- Re-invite Sahar to GitHub; add Sahar to Linear
- Connect the GitHub integration in Linear (Linear → Settings → Integrations → GitHub)
- **Supabase redirect allowlist** (2 minutes, needed before password-reset and confirmation emails can open the app): Supabase dashboard → Authentication → URL Configuration → "Redirect URLs" → Add URL → type `serenity://**` → Save.
- ~~Turn on branch protection~~ **done 7 Dec** — ruleset on `main` requires both CI checks. See the MED-88 warning above about the bypass.
- **Rotate the database password.** It was pasted into a chat transcript on 7 Dec to apply the migrations, which are now applied and need it no more: Project Settings → Database → Reset database password. Nothing in the app uses it — the app and the web app use API keys.
- Vercel dashboard: confirm the latest web deploy succeeded

## Audio tooling — verified 7 Dec (read before planning content work)

Ibrahim has the lowest paid tier of both Suno and ElevenLabs. What that means,
checked against current sources rather than memory:

- **ElevenLabs Starter: $6/mo, 30,000 credits** (their own pricing page).
  ~1 credit per character, so ~30,000 characters/month. Measured from the 10
  drafted Stress Relief scripts: ~22,000 spoken characters for one theme of 10,
  so **~110,000 for all 50 tracks (estimate)** — roughly 4 months of Starter
  with zero re-takes. Plan: pilot on Starter (~4,500 chars), then one month of
  Creator (~$22, 121k credits per most sources — Ibrahim to confirm the real
  figure on his dashboard) to produce all 50, then downgrade.
- **ElevenLabs is fully automatable.** The pipeline drives it by API; Ibrahim's
  only step is pasting the key (MED-11). No clicking per track.
- **Suno has no public self-serve API** (checked 7 Dec; a partner beta is
  reported by one vendor source, nothing sign-up-able). Third-party "Suno API"
  wrappers are rejected: no commercial-use guarantee and they require handing
  over account credentials.
- **Therefore beds are generated by hand, once.** Claude writes the prompts,
  Ibrahim generates/auditions/downloads, drops the files in `content/beds/`.
  Driving suno.com via browser automation is possible but slower and riskier
  than Ibrahim doing it; not the plan.
- **15–20 beds cover all 50 tracks** — the pipeline loops a 1–2 min clip to any
  length and tracks share a `bed`. We do not need 50 pieces of music.
- **Unverified, Ibrahim to read off his own account:** his Suno monthly
  *download* cap (unofficial sources say ~20/mo on Pro — downloads, not
  generations, are the scarce resource) and that commercial rights apply to his
  specific tier in writing. The second one gates selling the app.

**Editing model, as explained to Ibrahim:** tracks are rebuilt from the script
text every time; nobody opens an audio editor. He gives notes in plain words,
Claude changes text/pause numbers/mix settings and re-runs one command (unchanged
lines are cached, so re-voicing is cheap). Claude can measure loudness, seams and
timing but cannot judge whether the voice sounds calming — that is the pilot
(MED-52) and it is Ibrahim's call.

## Known gaps
- GitHub CLI (`gh`) is not installed, so Claude can't open pull requests from the terminal yet; feature branches are merged into `main` locally.
- Native app: Home, Explore, the theme page, the player, auth, onboarding, Breathe and most of Settings exist; Sleep, the Library and the Stats screens do not. Never run on a device, so nothing about how it looks or sounds has been judged by a person.
- Player gaps: no lock-screen or notification controls yet (MED-35), no looping visual behind the cover, no favourite. A sleep timer set while the app is in the background cannot fire until JavaScript runs again — the robust version is native and belongs with MED-35.
- Player audio is a labelled stand-in for every track until MED-29 (D25).
- The catalog in the app is a placeholder module, not Supabase, and holds only the 10 Stress Relief tracks.
- Auth gaps: no Sign in with Apple (MED-87), no change-password or delete-account screen (MED-44, MED-30). Until the redirect allowlist entry above exists, a reset email's link will not open the app.
- The paywall shows placeholder prices and cannot take a payment (MED-67); every track is free meanwhile, so nothing is locked.
- Onboarding answers are still only on the device, so reinstalling the app asks the questions again. The columns now exist, so this is a change in `app/src/onboarding/onboarding-store.ts` rather than a blocked one.
- No cover art: covers are tinted squares with the title's first letter until MED-61.
- Audio: 3 legacy MP3s only; 0 of 50 planned tracks produced; pilot (MED-52) not done. No music beds yet.
- **MED-21's baseline snapshot is not done.** The Supabase CLI runs `pg_dump` inside Docker, and Docker is not installed on Ibrahim's PC, so `db pull` and `db dump` both fail. The migrations are now under CLI management (the history table exists and records all three), but the files in `supabase/migrations/` do not yet describe the pre-existing tables (`profiles`, `sessions`, `push_subscriptions`), so the database could not be rebuilt from the repo alone.
- The app still reads the placeholder catalog module, and `themes`/`tracks` in the database are empty — the rows have to be seeded before the switch is worth making.

## Legacy web app (`src/`)
Live at https://serenity-pi-three.vercel.app. Production build passes (checked 5 Dec). Features: auth incl. password reset, onboarding with display name, 6 themes / 31 sessions (3 with audio), breathing, 8 sleep sounds (no audio), player with lock-screen controls and sleep timer, session history, streak and mood tracking, daily reminders (in-app + web push), profile and settings page.
