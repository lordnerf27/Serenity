# Status

Last updated: 2026-12-07 by Claude. Update at the end of every work session.

## Plain-English summary for Ibrahim
- The app's screens are designed on paper: every screen, how you move between them, and the look (colours, fonts, cover art style). Read `docs/design/README.md` and answer the 5 quick questions at the end.
- The rulebook for meditation scripts is written: tone of voice, structure, pacing and safe wording for anxiety. See `docs/content/BIBLE.md`.
- The first 10 meditation scripts (Stress Relief) are drafted and ready for you to read in `docs/content/scripts/stress-relief/`.
- The machine that turns a script into a finished track is built and tested. For now it uses a stand-in "voice" (noise), because the real voice needs your ElevenLabs key.
- The database changes for the catalog, listening history and profiles are written and tested, but not switched on yet. They go live once the database password is available. You don't need to paste any SQL.
- **The app now has real screens.** Four tabs along the bottom (Home, Explore, Sleep, You), the Explore grid of five themes, and a theme page listing the ten Stress Relief tracks. Titles are in the rounded font you picked. Sleep and You say what is coming, because they need things not built yet. Nothing is faked: anything needing your listening history, your sign-in or the player is left out rather than filled with made-up numbers.
- **The player works.** Tap any track and it plays for real: a bar above the tabs that keeps playing while you browse, and a full screen with the cover, a progress bar you can drag, skip back/forward 15 seconds, and a sleep timer. It keeps playing when the screen locks. No track has its own recording yet, so it plays one real track from the old app and says on screen that it is a stand-in.
- The screens are merged and pushed to GitHub. GitHub's own checks ran them on a clean machine and passed, and the old web app is still live and unaffected.
- You cannot open it on your phone yet — that needs an Expo account and a development build (MED-18).
- Next, without you: more scripts after your feedback on the first 10, and the sign-in and onboarding screens.
- Still parked until you have time: Apple and Google developer accounts, the Expo account, the ElevenLabs key, the database password. Linear items waiting on your review are marked "In Review".

## Done
- MED-5 Node.js + ffmpeg on Ibrahim's PC (15 Nov)
- MED-15 Linear project, milestones, labels, tasks (15 Nov)
- MED-16 Repo synced and cleaned; old HANDOFF.md archived to `docs/archive/` (5 Dec)
- `profiles` table created in Supabase (5 Dec, see D13)

## In review (waiting on Ibrahim)
- MED-32 UX design pass — `docs/design/README.md`: screen map (4 tabs: Home, Explore, Sleep, You), text wireframes for every screen, visual style (colour usage with checked contrast ratios, type, spacing, motion, icons, cover art per theme). Section 4 lists 5 decisions for Ibrahim.
- MED-48 Content bible — `docs/content/BIBLE.md`: voice, four-part structure, script file format with `[N]` pause markers, pacing and word budgets, avoid-list, safe wording for anxiety/panic, theme tone notes, review checklist.
- MED-53 Stress Relief scripts (10) — `docs/content/scripts/stress-relief/`. All pass the pipeline's format check; estimated runtimes within 5% of target; the 20-min track built end-to-end (20:11, −16.2 LUFS). Three tracks are below the bible's word ranges (they lean on silence); the pilot decides. `bed: tbd` until music beds exist.
- MED-25 `themes` + `tracks` migration, MED-27 `plays` migration (+ legacy copy script), MED-26 `profiles` columns migration — in `supabase/migrations/`, **not applied**. Tested in PGlite (real Postgres in Node) with a stubbed `auth` schema: 20 checks for catalog/plays incl. RLS, 7 for profiles. Not yet run against the real project. Applied by Claude after the MED-21 baseline (D18).

## In progress
- MED-37 Catalog screens — **done so far**: the four-tab shell (`expo-router/tabs`), Home, Explore, the theme page, Nunito + Inter loaded behind the splash screen, a shared type scale in `src/components/text.tsx`, and `src/data/catalog.ts` holding the ten real Stress Relief tracks in the shape of the `themes`/`tracks` tables. `npm run check` green (typecheck, lint, 18 tests); both bundles export; the five font faces were verified present in the export by content hash. **Remaining**: Sleep list (needs MED-62), Breathe screen, length filters and per-track progress (need the other scripts and MED-38), and reading from Supabase instead of the placeholder module (needs MED-21/25 applied). Track rows became pressable with MED-36.
- MED-36 Mini-player + full-screen player — **done** (`503b2e7`). `expo-audio` 58.0.12 behind one app-wide `PlayerProvider` (`app/src/player/`), so audio survives moving between screens. Mini-player is rendered as part of the tab bar, so it needs no guess at the bar's height. Full player is a modal: cover, draggable/tappable scrubber, ±15s, play/pause, sleep timer (10/20/30/45/60 min or end of track). Background + silent-mode playback on, `interruptionMode: 'doNotMix'`; the plugin's default microphone permission turned **off** — this app never records (D25). Sleep timer is measured in the track's own timeline, so pausing does not spend it. `npm run check` green (39 tests, was 18); expo-doctor 20/20; both bundles export. **Remaining**: the looping lo-fi visual behind the cover (MED-35 + MED-61), the favourite heart (needs MED-39), lock-screen/notification controls (MED-35), and real audio per track (MED-29). Not yet heard on a device.
- MED-51 Audio pipeline — `content/pipeline/` (D17). `npm run build-track -- <script.md>`: script check → voice clips (cached) → narration with pauses → seamless bed loop → ducking, EQ, fades → master to −16 LUFS / ≤ −1.5 dBTP AAC → metadata JSON for the `tracks` table. `npm run check` green (typecheck + 6 tests incl. an end-to-end build). Remaining: ElevenLabs voice (needs MED-11 key + MED-49 voice), upload to R2 (MED-29), write metadata to the database (after migrations are applied). Not yet judged by ear.
- MED-17 Shared-notes system — docs done; waiting on Linear↔GitHub integration and `gh`.
- MED-18 Native app in `app/` — code done and verified (Expo SDK 58, Expo Router, TypeScript, NativeWind, encrypted Supabase session, Jest, ESLint + Prettier; `npm run check` green, iOS + Android bundles build). Remaining: run on a real phone via a development build (needs Expo account + Supabase key).
- MED-19 CI — `.github/workflows/app-ci.yml` runs `npm run check` in `app/` on PRs and pushes to main. **Confirmed working 7 Dec: runs #1 (7f6375e), #2 (dd121de) and #3 (d40fb68) all green on GitHub.** Remaining: turn on branch protection (Ibrahim). The audio pipeline is not in CI yet (needs ffmpeg on the runner).

## Next (Claude)
- Next screens, none of which need a key: the welcome and sign-in UI (MED-33), the onboarding steps (MED-34) and the paywall's layout (MED-42).
- After Ibrahim's feedback on the first batch: scripts for Study Mode (MED-54), Work Mode (MED-55), Anxiety Ease (MED-56), Calm Mind & Weekend Reset (MED-57).
- MED-21 Supabase migrations baseline — needs the database password; then apply MED-25/26/27.
- Add the audio pipeline to CI.

## Waiting on Ibrahim
Linear shows these as not started; confirm in Linear if any are already done.
- Review: MED-32 design (5 questions), MED-48 content bible, MED-53 scripts. Four of the five design questions answered 7 Dec (D22): four tabs, paywall after onboarding, 5 free-forever tracks, rounded headings (Nunito) + Inter body. **Cover art direction (question 5) still open** — it blocks MED-61, not the screens. Screen work is unblocked.
- Apple Developer account ($99/yr) and Google Play developer account ($25); both take days to approve
- Pick the app name from the shortlist (LAUNCH_PLAN.md §2); buy the domain
- Accounts: Expo, RevenueCat, Cloudflare (R2), Resend, Sentry, PostHog
- ElevenLabs API key (MED-11) and confirm ElevenLabs + Suno plans include commercial use
- Re-invite Sahar to GitHub; add Sahar to Linear
- Connect the GitHub integration in Linear (Linear → Settings → Integrations → GitHub)
- Create `app/.env` from `app/.env.example` with the Supabase publishable key (Supabase dashboard → Project Settings → API Keys)
- Turn on branch protection: GitHub → Settings → Branches → add rule for `main` → require status check "Typecheck, lint, test"
- For MED-21: Supabase database password (Project Settings → Database), entered by you when Claude runs `supabase db pull`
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
- Native app: Home, Explore, the theme page and the player exist; auth, onboarding, the paywall, Sleep and You do not. Never run on a device, so nothing about how it looks or sounds has been judged by a person.
- Player gaps: no lock-screen or notification controls yet (MED-35), no looping visual behind the cover, no favourite. A sleep timer set while the app is in the background cannot fire until JavaScript runs again — the robust version is native and belongs with MED-35.
- Player audio is a labelled stand-in for every track until MED-29 (D25).
- The catalog in the app is a placeholder module, not Supabase, and holds only the 10 Stress Relief tracks.
- No cover art: covers are tinted squares with the title's first letter until MED-61.
- Audio: 3 legacy MP3s only; 0 of 50 planned tracks produced; pilot (MED-52) not done. No music beds yet.
- Migrations are tested against a stub of Supabase's `auth` schema, not the real project.

## Legacy web app (`src/`)
Live at https://serenity-pi-three.vercel.app. Production build passes (checked 5 Dec). Features: auth incl. password reset, onboarding with display name, 6 themes / 31 sessions (3 with audio), breathing, 8 sleep sounds (no audio), player with lock-screen controls and sleep timer, session history, streak and mood tracking, daily reminders (in-app + web push), profile and settings page.
