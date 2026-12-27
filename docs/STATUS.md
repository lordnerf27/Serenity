# Status

Last updated: 2026-12-27 by Claude. Update at the end of every work session.
Rewrite what changed instead of adding to it: finished work lives in Linear and git, reasons in `DECISIONS.md`.

## Plain-English summary for Ibrahim
- **The app is built, but nobody has used it past the sign-up screen.** That is the biggest gap.
  Next step: sign in on the virtual phone, click through everything, and say what feels wrong.
- **How complete (estimate, 15 Dec):** 25 of 28 in-app features, about 90%. Missing: the
  Support / Privacy / Terms links, offline downloads, and whatever your testing turns up.
- **The database was paused and is running again (27 Dec).** All 58 tracks and 6 themes are there.
  Supabase probably paused it because nobody had used it for a while, so it can happen again.
- **What the app does today:** sign-up and sign-in, onboarding, Home, Explore, search, Sleep, a player
  with a sleep timer, breathing exercises, SOS, favourites, history, stats, mood check-in, a monthly
  recap, daily reminders, settings and account deletion.
- **The sound is a stand-in.** Tracks are called "Track 1", "Sleep sound 1" and so on, and all play the
  same sample. Ten Stress Relief scripts are drafted; none of the 50 tracks is recorded.
- **Focus is the app only (D37).** Payments, audio, store accounts, marketing and new sign-in methods
  are set aside until you say so. There is no launch date (D12).

## Next
1. Ibrahim signs in on the virtual phone and tries every screen (steps under "Test the app").
2. Claude fixes what that turns up.
3. Claude checks what a computer can't: lock-screen controls, reminders arriving, the vibration in the
   breathing exercise, and saving listens and favourites while signed in.

Offline downloads (MED-46) wait for real audio.

## Test the app
- **Virtual Android phone** on Ibrahim's PC, with the app installed (build `6559f470`, made from
  `f025a25`). Start it with `C:\Users\ibrah\Android\Sdk\emulator\emulator.exe -avd Serenity_Pixel`.
- **A real Android phone:** open the
  [same build](https://expo.dev/accounts/lordnerf/projects/serenity/builds/6559f470-90b8-4f9d-8987-6aa62cf879fd)
  and tap Install.
- **iPhone:** needs the Apple Developer account first (MED-8).

## In review: built, waiting for a phone
The automated checks pass. None of these has been judged by a person on a phone.

| Issue | What | Still to check or build |
|---|---|---|
| MED-18 | The app itself | Run on a real phone |
| MED-35 | Audio engine | Lock screen, long background play on Android, headphone buttons, calls |
| MED-37 | Home, Explore, Sleep, Breathe | Look and feel; strength of the breathing vibration |
| MED-38 | Listening tracking and resume | Saving while signed in |
| MED-39 | Favourites and history | Saving while signed in |
| MED-40 | Stats | Real numbers from real listens |
| MED-41 | Mood check-in | The flow before and after a track |
| MED-43 | Daily reminders | A reminder actually arriving |
| MED-45 | Icon, splash, offline and error states | Icon at launcher size, large text |
| MED-47 | Monthly recap | Sharing the image |

Waiting for Ibrahim to read: the content bible (MED-48, `docs/content/BIBLE.md`) and the ten Stress
Relief scripts (MED-53, `docs/content/scripts/stress-relief/`).

## Waiting on Ibrahim
Claude cannot see whether the first three are done.

- **Supabase redirect setting** (2 minutes). Until it exists, a password-reset email cannot open the
  app: Supabase → Authentication → URL Configuration → Redirect URLs → Add URL → `serenity://**` → Save.
- **Change the database password.** It was pasted into a chat on 7 Dec: Supabase → Project Settings →
  Database → Reset database password. The app does not use it.
- **Sahar (MED-14):** the GitHub invite was re-sent on 15 Dec and may have expired. Linear invite not sent.

Set aside with the rest of D37: Apple and Google developer accounts (MED-8, MED-9), the app name and
domain (MED-6, MED-7), service accounts other than Expo (MED-10), and the ElevenLabs key (MED-11).

## Set aside, partly built
- **Paywall (MED-42):** the trial-offer screen exists with example prices. Real prices, purchases and
  Restore need RevenueCat (MED-67); the Terms and Privacy links need the documents (MED-64).
- **Audio pipeline (MED-51):** `content/pipeline/` turns a script into a mastered track and can call
  ElevenLabs. It needs the key (MED-11), a chosen voice (MED-49), music beds (MED-50) and upload (MED-29).
- **Store builds (MED-20):** Expo cloud builds work for Android. iPhone builds and store submission need
  the developer accounts.

## Known gaps
- A reset email's link will not open the app until the redirect setting above exists.
- A listen begun offline is saved once the connection returns, but only if the app is still open by then.
- A sleep timer cannot fire while the phone has suspended the app's JavaScript; a native timer would fix
  it (MED-35).
- The paywall cannot take a payment. Every track is free meanwhile, so nothing is locked.
- No cover art (MED-61): lists show tinted squares with a letter; the player shows the night window.
- The migrations do not describe the original `profiles` table, so the database cannot be rebuilt from
  the repo alone (MED-21). `supabase db pull` needs Docker, which is not installed.
- Listening history is fetched whole at sign-in. If it grows large, the sums belong in a database view.
- GitHub CLI is not installed, so pull requests are opened and merged in Ibrahim's Chrome (D39).

## Audio tooling (checked 7 Dec; re-check prices and limits before use)
- **ElevenLabs Starter:** $6/month, 30,000 credits, about 1 credit per character. The ten drafted scripts
  hold about 22,000 spoken characters, so all 50 tracks need roughly 110,000 (estimate). Plan: pilot on
  Starter, then one month of Creator (about $22; Ibrahim to confirm its credits on his dashboard).
- **Suno has no public API.** Claude writes the prompts; Ibrahim generates and downloads the music into
  `content/beds/`. Third-party "Suno API" services are ruled out: no commercial-use guarantee, and they
  want the account login.
- **15–20 music beds cover all 50 tracks**, because the pipeline loops them.
- **Ibrahim to read off his Suno account:** the monthly download limit, and written commercial rights for
  his plan. The second one decides whether the app can be sold with this music.
- Tracks are rebuilt from the script text, so edits are made in words, not in an audio editor. Claude can
  measure loudness and timing but not whether a voice is calming; Ibrahim judges that in the pilot (MED-52).

## Checks
- 27 Dec: `npm run check` in `app/` passed (225 tests). Both GitHub checks passed on the last `main` commit.
- `main` accepts changes only by pull request with both checks green (D39).
