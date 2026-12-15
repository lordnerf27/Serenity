# Status

Last updated: 2026-12-15 by Claude. Update at the end of every work session.

## Plain-English summary for Ibrahim
- **15 Dec — the app is feature-complete, apart from what was ruled out as fluff (D37):**
  payments and real audio. Built today, each one checked and pushed:
  - **Delete account** in Settings. It asks first, then removes the account and everything
    stored about it, for good.
  - **Mood check-in.** "How are you feeling?" before a meditation, and again when it ends,
    followed by a "Nicely done" card (minutes, streak, before → after). Stats now shows how
    your mood changes.
  - **Track pages.** Tapping a meditation shows its cover, length, description, where you got to,
    Play / Resume, and favourite.
  - **App icon and splash screen.** A night window with a warm moon, replacing Expo's template
    icons. The player shows the same window, with rain on the glass and the lamp glowing.
  - **Avatar** (16 emoji, the same as the old web app), **a light vibration at the end of each
    breath**, and **"Your month in calm"**, a monthly card you can share to Instagram Stories.
  - **Finishing touches.** A "You're offline" strip, screen-reader headings, plain error
    messages. Signing out now stops the audio and the reminder, and a listen started without
    signal is no longer lost.
  - **SOS button, "New this week" and search** (D44). SOS plays a short calming track straight
    away; search is the box at the top of Explore.
- **Your work is on GitHub's `main`.** GitHub refuses direct pushes, so each batch goes in through a
  pull request (D39): #1 and #2 both merged 15 Dec (`main` = `f025a25` after #2).
- **How complete (estimate, 15 Dec):** in-app features about 90% built (25 of 28: the design and
  Linear plus search); 0% checked on a phone; the whole product with fluff roughly 55%. Missing
  in-app: Support/Privacy/Terms links (need the documents), offline downloads (need audio), and
  whatever the first look on a phone finds.
- **The Android test build with everything above is ready** (15 Dec, build `6559f470`, from
  `f025a25`): https://expo.dev/accounts/lordnerf/projects/serenity/builds/6559f470-90b8-4f9d-8987-6aa62cf879fd
  — open on an Android phone and tap Install. Older builds lack SOS and search; the 10 Dec one
  cannot run this version at all. iPhone builds need the Apple Developer account (MED-8). With no
  Android phone to hand, the plan is Android Studio's emulator on Ibrahim's PC (C: had 22 GB free
  on 15 Dec; the setup needs an estimated 8–12 GB, to confirm before installing).
- **Sahar re-invited to GitHub 15 Dec** (`Saharhatescoding`; the May invite had expired, so it was
  cancelled and re-sent). Pending until Sahar accepts. Linear invite still to do (MED-14).
- **9 Dec — focus is the app only.** Ibrahim: ignore audio, scripts, music, store sign-ups and
  marketing for now; build the app. Tracks are placeholders ("Track 1"…"Track 10" in every theme,
  "Sleep sound 1"…"8"), all playing the labelled stand-in audio (D35).
- **The app now remembers your listening.** It picks up where you stopped, shows "Continue
  listening" on Home, ticks finished tracks (✓) and half-marks started ones (◐) on each theme page
  with "4/10 done", and keeps your streak.
- **Library and Stats exist.** The You tab shows your streak, total minutes and this week's chart,
  with Favourites (the heart on the player), History (every listen) and Stats (minutes, streak,
  top themes, most played, progress per theme).
- **The Sleep tab works.** Eight sleep sounds that loop until the sleep timer ends (30 minutes
  unless you pick another), and the longest meditations as "Longer wind-downs".
- **The catalog comes from the database now**, not from a list inside the app, with a copy kept on
  the phone so it opens without signal.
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
- MED-38 Listening tracking + resume — **built 9 Dec** (D35), in review until heard on a phone. `src/listening/`: `plays.ts` (pure rules: finished = within the last 15 s; resume only past 15 s and before the end; a jump of more than 2 s is a seek, not listening), `play-recorder.ts` (one `plays` row per opening of a track; saves every 15 s, on pause, on finishing, on going to the background, and before the next track; writes queued in order; never blocks the audio), `listening-context.tsx` (history loaded once per sign-in, then kept current from the recorder). The player resumes by seeking once the new file reports from its start; both the recorder and the sleep timer ignore the old file's status until then (`isFromNewSource`), which also fixes a latent case where switching tracks could set off the sleep-timer fade at once. **Unverified**: a signed-in write (needs an account), and real-phone behaviour.
- MED-39 Library — **built 9 Dec**: Favourites (new `favourites` table, RLS owner-only; heart on the player, optimistic with rollback and a message), History, and Continue listening on Home. Screens `app/favourites.tsx`, `app/history.tsx`.
- MED-40 Stats — **built 9 Dec**: `src/listening/stats.ts` (total minutes, streak in local days with a 1-minute floor that survives until the next morning, Monday-first week, top themes, most played, progress per theme), `app/stats.tsx`, and the You tab summary with a plain-views week chart.
- MED-37 Catalog screens — **Sleep tab built 9 Dec**: sleep sounds loop (`player.loop` via `src/player/looping.ts`), default to a 30-minute timer, and hide the scrubber, ±15 s and "end of track"; the timer counts across laps (`lapsAfter`/`timelinePosition`). Catalog now read from Supabase (`src/data/catalog-source.ts`, `catalog-rows.ts`, `catalog-context.tsx`) with a device cache and loading/error states. **Earlier**: the four-tab shell (`expo-router/tabs`), Home, Explore, the theme page, Nunito + Inter loaded behind the splash screen, a shared type scale in `src/components/text.tsx`, and `src/data/catalog.ts` holding the ten real Stress Relief tracks in the shape of the `themes`/`tracks` tables. `npm run check` green (typecheck, lint, 18 tests); both bundles export; the five font faces were verified present in the export by content hash. **Length filters are now built** (`867d28b`): three bands in `src/data/length-bands.ts`, every track in exactly one of them, listed across themes shortest first. The labels read "Up to 5 min" / "6–10 min" / "11+ min" rather than the wireframe’s "3–5 / 6–10 / 12+", which described today’s shortest and longest tracks rather than the bands. **Remaining**: the track detail page from the screen map. Track rows became pressable with MED-36. The Breathe screen is **done** (`5cb3fad`): three patterns in `src/breathe/patterns.ts`, whose timing is derived from a timestamp rather than counted up, so a hold does not drift; the circle is animated with React Native's own `Animated` off the JS thread, and Reduce Motion is honoured. Home has the wireframe's "Need a minute?" entry. Missing: the light haptic tap at the end of a cycle (needs expo-haptics and a real phone to judge).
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
- MED-19 CI — `.github/workflows/app-ci.yml` runs `npm run check` in `app/` on PRs and pushes to main. **Confirmed working 7 Dec: runs #1 (7f6375e), #2 (dd121de) and #3 (d40fb68) all green on GitHub.** The audio pipeline now has its own workflow too (`pipeline-ci.yml`, `c8519a8`): it installs ffmpeg on the runner and runs the pipeline's typecheck and tests, including the end-to-end build, with no API keys — the tests use the stand-in voice, so a push costs no ElevenLabs credits. Branch protection is on as of 7 Dec and requires both checks; both workflows then lost their `paths:` filters (`b9700f7`, D31), because a required check that never runs is not a passing check, so a docs-only pull request could never have been merged. With the bypass gone (MED-88, checked 15 Dec) the checks now gate every change; PRs #1 and #2 passed both.

## Next (Claude) — the app, per D37
- Fix whatever the first look on a real phone turns up. Nothing has been judged by eye yet: the
  icon at launcher size, the night scene, the haptic's strength, text at large sizes.
- Offline downloads (MED-46): waiting on real audio. Downloading the stand-in file would test
  nothing.
- Ruled out as fluff for now (D37): payments (MED-42 purchase, MED-67, MED-28), audio production
  (MED-29, MED-49–63), new sign-in methods (MED-87), store work, the website (MED-64), marketing.

## Done 15 Dec (branch `app/complete-in-app-features`)
- `91af717` MED-30/MED-44 delete account: `public.delete_my_account()` applied to the live database; an anonymous call is refused (401). D38.
- `bcb276b` MED-41 mood check-in before/after, completion card, mood in Stats. D40.
- `3ca699d` MED-37 track detail page; list taps open it. D42.
- `3a8893c` MED-45 app icon, adaptive icon, themed icon, splash (generated, D41); Expo packages to the current SDK 58 set.
- `dad17ac` MED-45 offline strip (expo-network), heading roles, plain playback errors.
- `7aa2443` MED-44 avatar emoji.
- `2f096b0` MED-37 breathing haptic (expo-haptics).
- `6a04ae2` MED-47 "Your month in calm", shared as an image (view-shot + expo-sharing). D43.
- `15cc272` sign-out stops playback and the reminder; offline listens retried.
- `4b7ffc0` MED-35 looping night-window scene on the player.
- `1062a28` SOS, "New this week" (`tracks.published_at`, applied live), search. D44.
- Checks at the end: `npm run check` green (225 tests, was 188), `expo-doctor` 20/20, iOS + Android bundles export.
- Cleanup (branch `app/remove-unused`, D45): removed `expo-device`, `expo-image`, `expo-web-browser`
  (never imported), made exports used only in their own file private, and dropped the legacy-listen
  path from `plays` (two columns, the track-or-legacy check, the copy script; `track_id` now
  required). Migration `20261216120000` applied live; checked first that no such rows existed.
  Reviewed with the two-axis code review (standards + spec). Merged as PR #4.
- **Old web app retired** (branch `web/retire-legacy-web-app`, D46): its code, the `send-reminders`
  Edge Function, the 15-minute cron job, and the empty `sessions` and `push_subscriptions` tables
  are gone (migration `20261216130000`). The Vercel address shows a one-page notice from `site/`.
  Merged as PRs #5 and #6 (#6 replaces the old service worker, so returning browsers stop showing
  the cached old app). Deleted in the Supabase dashboard: the deployed `send-reminders` function
  and the three VAPID secrets. MED-31 and MED-74 are Done.
- **Virtual Android phone on Ibrahim's PC** (15 Dec): Android command-line tools, emulator and an
  Android 15 image in `C:\Users\ibrah\Android\Sdk` (not AppData), Java 17 (Microsoft OpenJDK)
  installed with winget, virtual phone `Serenity_Pixel` (Pixel 8 shape). Windows Hypervisor
  Platform was already usable. Build `6559f470` is installed on it and opens to the welcome
  screen. Start it with `C:\Users\ibrah\Android\Sdk\emulator\emulator.exe -avd Serenity_Pixel`.
  C: had 16.4 GB free afterwards.

## Waiting on Ibrahim
Linear shows these as not started; confirm in Linear if any are already done.

- ~~MED-88 — branch-protection bypass~~ **done.** Checked 15 Dec in GitHub → Settings → Rulesets →
  "protect main": the bypass list is empty, and it requires a pull request plus both CI checks.
  Every change now goes in by pull request (D39); PRs #1 and #2 went through that way. `gh` is not
  needed: Claude opens and merges pull requests in Ibrahim's Chrome.
- Review: MED-32 design (5 questions), MED-48 content bible, MED-53 scripts. Four of the five design questions answered 7 Dec (D22): four tabs, paywall after onboarding, 5 free-forever tracks, rounded headings (Nunito) + Inter body. **All five design questions are now answered**: question 5 (cover art) answered 7 Dec — a mix of scenes and abstract covers, held together by one fixed treatment (D28). MED-61 is unblocked.
- Apple Developer account ($99/yr) and Google Play developer account ($25); both take days to approve
- Pick the app name from the shortlist (LAUNCH_PLAN.md §2); buy the domain
- Accounts: ~~Expo~~ (exists: builds run under `lordnerf`), RevenueCat, Cloudflare (R2), Resend, Sentry, PostHog
- ElevenLabs API key (MED-11) and confirm ElevenLabs + Suno plans include commercial use
- ~~Re-invite Sahar to GitHub~~ (sent 15 Dec, Sahar to accept); add Sahar to Linear
- Connect the GitHub integration in Linear (Linear → Settings → Integrations → GitHub)
- **Supabase redirect allowlist** (2 minutes, needed before password-reset and confirmation emails can open the app): Supabase dashboard → Authentication → URL Configuration → "Redirect URLs" → Add URL → type `serenity://**` → Save.
- ~~Turn on branch protection~~ **done 7 Dec** — ruleset on `main` requires both CI checks. The admin bypass was removed later (MED-88).
- **Rotate the database password.** It was pasted into a chat transcript on 7 Dec to apply the migrations, which are now applied and need it no more: Project Settings → Database → Reset database password. Nothing in the app uses it — the app and the web app use API keys.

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
- GitHub CLI (`gh`) is not installed, so pull requests are opened in the browser (D39).
- Native app: every screen in the design's map exists; the only one not working is the paywall's real purchase (fluff, D37). Never run on a device, so nothing about how it looks or sounds has been judged by a person.
- A listen begun offline is recorded once the connection returns, but only if the app is still open by then; one started offline and closed offline is lost.
- Player gaps: a sleep timer set while the app is in the background cannot fire until JavaScript runs again — the robust version is native and belongs with MED-35.
- Player audio is a labelled stand-in for every track until MED-29 (D25).
- The catalog is placeholder rows in Supabase (D35); real tracks replace them by updating the rows in place.
- Auth gaps: no Sign in with Apple (MED-87, fluff per D37). Until the redirect allowlist entry above exists, a reset email's link will not open the app.
- The paywall shows placeholder prices and cannot take a payment (MED-67); every track is free meanwhile, so nothing is locked.
- No cover art: list covers are tinted squares with the title's first letter until MED-61; the player has the night scene.
- Audio: 3 legacy MP3s only; 0 of 50 planned tracks produced; pilot (MED-52) not done. No music beds yet.
- **MED-21's baseline snapshot is not done.** The Supabase CLI runs `pg_dump` inside Docker, and Docker is not installed on Ibrahim's PC, so `db pull` and `db dump` both fail. The migrations are now under CLI management (the history table exists and records all three), but the files in `supabase/migrations/` do not yet describe the pre-existing tables (`profiles`, `sessions`, `push_subscriptions`), so the database could not be rebuilt from the repo alone.
- Listening history is fetched whole per sign-in; fine for years of use, but if it grows the sums belong in a database view.

## Retired web app
The React + Vite web app was retired on 15 Dec (D46). Its address, https://serenity-pi-three.vercel.app,
serves the notice page in `site/`. Its code is in git history before the D46 merge.
