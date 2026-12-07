# Serenity — UX design pass (MED-32)

Status: **draft for Ibrahim's review**. Nothing here is built yet. Once approved, the native app screens (MED-33 to MED-45) are built against this document.

Three parts:
1. [Screen map](#1-screen-map) — every screen and how you move between them.
2. [Wireframes](#2-wireframes) — rough layout of each screen.
3. [Visual style](#3-visual-style) — colours, type, spacing, motion, cover art.

Open questions for Ibrahim are collected at the end: [Decisions needed](#4-decisions-needed).

---

## 1. Screen map

Four tabs along the bottom, a mini-player that sits above the tabs whenever something is playing, and a few full-screen flows that open on top.

```
App start
 ├─ Signed out ─► Welcome ─► Sign up / Sign in ─► (Forgot password)
 │                                 │
 │                                 ▼
 │                Onboarding (first sign-in only)
 │                  1. "What brings you here?"
 │                  2. Daily reminder (optional)
 │                  3. Trial offer ─► Paywall
 │                                 │
 └─ Signed in ────────────────────►▼
                     ┌───────────── Tabs ─────────────┐
                     │ Home │ Explore │ Sleep │ You     │
                     └────────────────────────────────┘
                        ▲ mini-player above the tabs while audio plays

 Home      ─► Track detail ─► Player
           ─► "Continue listening" ─► Player (resumes)
           ─► Breathe (exercise)
 Explore   ─► Theme page ─► Track detail ─► Player
 Sleep     ─► Sleep sound ─► Player (loop mode + timer)
 You       ─► Library (history, favourites)
           ─► Stats
           ─► Settings ─► Account, Reminders, Subscription, Delete account
 Player    ─► Mood check-in (before, optional) … Mood check-in (after) ─► Completion
 Any locked track ─► Paywall
```

| Screen | Purpose | Linear |
|---|---|---|
| Welcome | One calm line, sign up / sign in | MED-33 |
| Sign up / Sign in / Forgot password | Email + password, Sign in with Apple | MED-33 |
| Onboarding | Pick a reason (student, work, anxiety, stress, just relax), reminder, trial offer | MED-34 |
| Paywall | 7-day free trial, monthly / yearly, restore purchases | MED-42 |
| Home | Greeting, continue listening, picked for you, quick breathe | MED-37 |
| Explore | 5 theme cards → theme page with 10 tracks | MED-37 |
| Theme page | Cover, description, track list with progress (4/10) | MED-37 |
| Track detail | Cover, length, description, play, favourite | MED-37 |
| Sleep | 8 ambience loops + sleep-length tracks | MED-37, MED-62 |
| Breathe | Guided breathing circle (box, 4-7-8, simple) | MED-37 |
| Mini-player | Title, play/pause; tap to open the full player | MED-36 |
| Player | Looping lo-fi visual, scrubber, ±15 s, sleep timer, favourite | MED-35, MED-36 |
| Mood check-in | 5 faces before (optional) and after a track | MED-41 |
| Completion | Minutes, streak, mood change | MED-41 |
| You | Name, streak, links to Library, Stats, Settings | MED-44 |
| Library | Recently played, history, favourites | MED-39 |
| Stats | Total minutes, streak, weekly chart, top themes | MED-40 |
| Settings | Name, password, reminders, subscription, sign out, delete account | MED-44 |

Why four tabs: the plan lists Home, Explore, Sleep, Library and Profile. Library and Profile are both "my stuff" and each is small, so they share one **You** tab. Four tabs leave more room per label on small phones.

---

## 2. Wireframes

Phone width shown as 34 characters. `[ ]` = button, `▢` = cover image, `▶` = play.

### Welcome
```
┌──────────────────────────────────┐
│                                  │
│        (slow drifting haze)      │
│                                  │
│            Serenity              │
│   lo-fi calm, ten minutes a day  │
│                                  │
│                                  │
│   [   Start your free week   ]   │
│   [   I already have an account] │
│                                  │
│   Not medical advice. Terms ·    │
│   Privacy                        │
└──────────────────────────────────┘
```

### Onboarding — step 1 of 3
```
┌──────────────────────────────────┐
│  ● ○ ○                    Skip   │
│                                  │
│  What brings you here?           │
│  Pick one. You can change it     │
│  later.                          │
│                                  │
│  ┌────────────────────────────┐  │
│  │ 📚  Studying               │  │
│  ├────────────────────────────┤  │
│  │ 💼  Work                   │  │
│  ├────────────────────────────┤  │
│  │ 🌊  Anxiety                │  │
│  ├────────────────────────────┤  │
│  │ 🪨  Stress                 │  │
│  ├────────────────────────────┤  │
│  │ ☕  Just want to relax     │  │
│  └────────────────────────────┘  │
│                                  │
│   [          Next          ]     │
└──────────────────────────────────┘
```
Step 2: "Want a gentle daily nudge?" with a time picker and **Not now**. Step 3: the trial offer, which is the paywall in its onboarding variant.

### Paywall
```
┌──────────────────────────────────┐
│  ✕                               │
│        ▢▢▢ (cover collage)       │
│                                  │
│  Try everything free for 7 days  │
│  ✓ 50 guided tracks, 5 themes    │
│  ✓ Sleep sounds + timer          │
│  ✓ Stats and streaks             │
│                                  │
│  ( ) Yearly   $X / year   -XX%   │
│  (•) Monthly  $X / month         │
│                                  │
│   [   Start free trial   ]       │
│  Free for 7 days, then $X/month. │
│  Cancel anytime in Settings.     │
│  Restore purchases · Terms ·     │
│  Privacy                         │
└──────────────────────────────────┘
```
Prices are placeholders until MED-67. Apple requires the price after the trial, restore purchases and the terms links on this screen.

### Home
```
┌──────────────────────────────────┐
│  Good evening, Ibrahim     🔥 4  │
│                                  │
│  Continue listening              │
│  ┌────────────────────────────┐  │
│  │ ▢  Racing Thoughts         │  │
│  │    Anxiety · 3 min left  ▶ │  │
│  │    ━━━━━━━━━━━━━──────     │  │
│  └────────────────────────────┘  │
│                                  │
│  Picked for you (Anxiety)        │
│  ▢ Heartbeat   ▢ Grounding  ▢ … │  ← horizontal row
│    Settle 7m     Now 10m         │
│                                  │
│  Need a minute?                  │
│  [ ◯ Breathe 1 min ] [ SOS 3m ]  │
│                                  │
│  New this week                   │
│  ▢ …   ▢ …   ▢ …                 │
│                                  │
│ ┌──────────────────────────────┐ │
│ │ ▢ Soft Landing      ❚❚       │ │ ← mini-player
│ └──────────────────────────────┘ │
│  Home   Explore   Sleep   You    │
└──────────────────────────────────┘
```
"Picked for you" follows the onboarding reason. "SOS" links to Panic Wave SOS (3 min) for anxiety users and Two-Minute Exhale otherwise.

### Explore
```
┌──────────────────────────────────┐
│  Explore                         │
│                                  │
│  ┌──────────────┐┌─────────────┐ │
│  │▢             ││▢            │ │
│  │Stress Relief ││Study Mode   │ │
│  │10 tracks     ││10 tracks    │ │
│  └──────────────┘└─────────────┘ │
│  ┌──────────────┐┌─────────────┐ │
│  │Work Mode     ││Anxiety Ease │ │
│  └──────────────┘└─────────────┘ │
│  ┌─────────────────────────────┐ │
│  │Calm Mind & Weekend Reset    │ │
│  └─────────────────────────────┘ │
│                                  │
│  By length                       │
│  [ 3–5 min ] [ 6–10 ] [ 12+ ]    │
└──────────────────────────────────┘
```

### Theme page
```
┌──────────────────────────────────┐
│  ‹                               │
│  ▢▢▢▢▢▢ (theme cover, full width)│
│  Anxiety Ease                    │
│  For racing hearts and busy      │
│  heads.               4/10 done  │
│                                  │
│  ✓ Panic Wave SOS          3 min │
│  ✓ 5-4-3-2-1 Grounding     5 min │
│  ◐ Social Anxiety Prep     6 min │
│    Heartbeat Settle   🔒   7 min │
│    …                             │
└──────────────────────────────────┘
```
✓ finished, ◐ started, 🔒 needs the subscription (after the trial ends).

### Player
```
┌──────────────────────────────────┐
│  ⌄                          ♡    │
│                                  │
│  ┌────────────────────────────┐  │
│  │   looping lo-fi scene      │  │
│  │   (window, rain, lamp)     │  │
│  └────────────────────────────┘  │
│                                  │
│  Racing Thoughts                 │
│  Anxiety Ease                    │
│                                  │
│  ━━━━━━━━━━●───────────────      │
│  4:12                     -3:48  │
│                                  │
│     ↺15       ❚❚        15↻      │
│                                  │
│  ☾ Sleep timer: off              │
└──────────────────────────────────┘
```
Swipe down or ⌄ to shrink back to the mini-player. Sleep timer options: 10, 20, 30, 45, 60 min, end of track.

### Mood check-in and Completion
```
┌──────────────────────────────────┐       ┌──────────────────────────────────┐
│  How are you feeling right now?  │       │            Nicely done.          │
│                                  │       │                                  │
│   😣    😟    😐    🙂    😌      │       │   10 min   ·   🔥 5 day streak    │
│                                  │       │                                  │
│        Skip                      │       │   Before 😟  →  After 🙂          │
└──────────────────────────────────┘       │                                  │
                                           │   [ Done ]   [ Next track ]      │
                                           └──────────────────────────────────┘
```

### Sleep
```
┌──────────────────────────────────┐
│  Sleep                           │
│                                  │
│  Sounds to fall asleep to        │
│  ┌──────┐┌──────┐┌──────┐┌──────┐│
│  │ rain ││ocean ││forest││ fire ││
│  └──────┘└──────┘└──────┘└──────┘│
│  ┌──────┐┌──────┐┌──────┐┌──────┐│
│  │ café ││ wind ││stream││white ││
│  └──────┘└──────┘└──────┘└──────┘│
│                                  │
│  Longer wind-downs               │
│  ▢ Deep Unwind            20 min │
│  ▢ Weightless             20 min │
│  ▢ 3 a.m. Mind            15 min │
└──────────────────────────────────┘
```
Sleep sounds loop until the timer ends; the timer defaults to 30 min on this tab.

### You
```
┌──────────────────────────────────┐
│  🌙  Ibrahim                     │
│  🔥 5-day streak · 212 min total │
│                                  │
│  ┌ This week ─────────────────┐  │
│  │  ▂ ▅ ▁ ▇ ▃ ▆ ▂             │  │
│  │  M T W T F S S             │  │
│  └────────────────────────────┘  │
│                                  │
│  Favourites                   ›  │
│  History                      ›  │
│  Stats                        ›  │
│  Settings                     ›  │
└──────────────────────────────────┘
```

### Settings
```
┌──────────────────────────────────┐
│  ‹ Settings                      │
│  Account                         │
│    Name                Ibrahim › │
│    Email               …       › │
│    Change password             › │
│  Reminders                       │
│    Daily reminder      9:00 pm ⬤ │
│  Subscription                    │
│    Plan       Trial, 4 days left │
│    Manage subscription         › │
│    Restore purchases             │
│  Help                            │
│    Support · Privacy · Terms     │
│                                  │
│    Sign out                      │
│    Delete account   (red text)   │
└──────────────────────────────────┘
```
Delete account asks once more ("This deletes your account and listening history. It can't be undone.") and then calls the backend (MED-30).

### Empty, loading, offline
- Loading: soft placeholder blocks in `bg.raised` that pulse slowly (1.6 s), never spinners in lists.
- Empty library: "Nothing here yet. Your favourite tracks will show up here." with a button to Explore.
- Offline: a small strip under the header, "You're offline. Downloaded and recent tracks still play." (downloads arrive post-launch with MED-46; until then: "You're offline. Reconnect to play tracks.")
- Error: plain sentence about what failed plus **Try again**; never a code or stack trace.

---

## 3. Visual style

**Mood: a dim room at night, one warm lamp on, a cassette playing.** Dark by default, low contrast surfaces, warm gold reserved for "now" and "you did it" moments, soft lavender for actions.

### Colour
Existing tokens in `app/src/theme/colors.js` (D15). No new colours needed; usage rules:

| Token | Hex | Use |
|---|---|---|
| `bg.base` | #121019 | Screen background |
| `bg.raised` | #1c1a2b | Cards, mini-player, tab bar |
| `bg.overlay` | #262435 | Sheets, pressed state, inputs |
| `accent.DEFAULT` | #9a82c0 | Primary buttons, active tab, progress bar |
| `accent.soft` | #c0b0d8 | Links, icons on dark |
| `accent.strong` | #7c64a6 | Pressed primary button |
| `warm.DEFAULT` | #d4a85c | Streak flame, "now playing", completion |
| `warm.soft` | #ecc88e | Highlights on warm elements |
| `text.primary` | #e6def2 | Titles, body |
| `text.secondary` | #a59cb8 | Subtitles, durations |
| `text.muted` | #68607e | Hints, disabled. Not for text people must read |

Contrast (WCAG, checked against `bg.base`): text.primary ≈ 14.5:1, text.secondary ≈ 7.2:1, accent.soft ≈ 9.4:1, warm.DEFAULT ≈ 8.6:1, text.muted ≈ 3.2:1 (large text and decorative only). Primary button: `bg.base` text on `accent.DEFAULT` ≈ 5.7:1. Figures computed with the WCAG formula; re-check when colours change.

Destructive actions use a muted red, `#d9827a` (≈ 6.7:1 on `bg.base`); to be added to `colors.js` as `danger` when Settings is built.

### Type
- Typeface: **Inter** (same as the web app), weights 300 / 400 / 500 / 600, loaded with `expo-font`. Alternative to consider: a rounded face such as Nunito for headings only, for a softer feel.
- Sizes: 28 screen title · 20 section title · 17 body · 15 secondary · 13 caption. Line height 1.4×.
- Follow the phone's text-size setting (Dynamic Type / font scale); layouts must survive 1.3× without clipping.
- Sentence case everywhere ("Continue listening", not "Continue Listening").

### Shape and spacing
- Spacing steps of 4: 4, 8, 12, 16, 24, 32. Screen side padding 20.
- Corner radius: 16 cards, 24 sheets and the player artwork, full-round buttons and chips.
- No hard borders; separate surfaces by colour (`bg.base` → `bg.raised`). Shadows only on the mini-player and sheets.
- Tap targets at least 44 × 44 pt.

### Motion
Everything slow and soft; nothing bounces.
- Screen transitions: default native push and modal (no custom animations).
- Player opens as a sheet from the mini-player (300 ms ease-out).
- Breathing circle: grows on the in-breath, shrinks on the out-breath, timed to the exercise.
- Player visual: a seamless 10–20 s loop (rain on a window, lamp flicker, cassette reels), static image when "Reduce Motion" is on.
- Haptics: one light tap on play/pause and at the end of a breathing cycle; none elsewhere.

### Icons
Line icons, 1.5 px stroke, rounded ends (Lucide set via `lucide-react-native`, to be confirmed for SDK 58 when building). Emoji only for moods and onboarding reasons, where they read as feelings.

### Cover art direction (for MED-61)
- One consistent illustrated world: a small room or window seen at night, grainy lo-fi texture, soft gradients, no text in the image.
- Each theme has its own scene and tint:
  - Stress Relief: rain on a window, deep blue tint.
  - Study Mode: desk lamp over open books, warm gold tint.
  - Work Mode: a laptop closing at dusk, lavender tint.
  - Anxiety Ease: a cup of tea by a calm lake, teal tint.
  - Calm Mind & Weekend Reset: a sunlit morning window, peach tint.
- Track covers are variations of the theme scene (time of day, weather, object), so a theme's 10 covers look like a set.
- Square 1:1, 1500 × 1500 master, exported at 600 px for the app. Readable at 56 px (mini-player size).

### App icon and splash
Icon: a crescent moon over a cassette reel (or a single warm lamp glow) on `bg.base`. Splash: `bg.base` with the icon mark centred; no text. Final art waits on the app name (MED-6) and brand kit (MED-76).

---

## 4. Decisions needed

Ibrahim, reply on MED-32 in Linear (or tell Claude) with your picks:

1. **Four tabs** (Home, Explore, Sleep, You) with Library and Stats inside You, or five tabs (Library separate)? Recommended: four.
2. **Paywall placement**: show the trial offer at the end of onboarding (recommended, matches the plan), or only when a locked track is tapped?
3. **Free tracks after the trial**: keep a few tracks free forever (e.g. the shortest track in each theme, 5 total) so non-subscribers still get value? Recommended: yes.
4. **Typeface**: Inter everywhere (recommended, matches the web app), or a rounded face for headings?
5. ~~**Cover art direction**: the "night room / window" scenes above, or something else (abstract gradients, nature photos)?~~ **Answered 7 Dec: a mix** — scenes by default, abstract where a scene would be forced, held together by one fixed treatment (theme tint, same grain, same light, no text, 1:1, readable at 56px). See D28.
