# Content bible (MED-48)

Status: **draft for Ibrahim's review**. Every script for the 50 tracks (MED-53 to MED-57) follows this document. Change it here first, then the scripts.

1. [Voice](#1-voice)
2. [Script structure](#2-script-structure)
3. [Script file format and pause markers](#3-script-file-format-and-pause-markers)
4. [Pacing and length](#4-pacing-and-length)
5. [Words to use and avoid](#5-words-to-use-and-avoid)
6. [Safe wording for anxiety, panic and low mood](#6-safe-wording-for-anxiety-panic-and-low-mood)
7. [Theme tone notes](#7-theme-tone-notes)
8. [Review checklist](#8-review-checklist)

---

## 1. Voice

**A calm friend sitting next to you with headphones on**, not a guru and not a therapist.

- Warm, plain, a little playful where it fits (lo-fi, tape, rain, coffee). Never cutesy.
- Second person, present tense: "You notice your shoulders."
- Short sentences, written for the ear. One idea per sentence.
- Invite, don't order: "you might", "if it feels okay", "see if you can". Exception: very short, clear breath cues ("Breathe in.") are fine as plain instructions.
- Honest: the app helps people pause and feel a bit better. It doesn't promise to fix anything.
- Inclusive: no assumptions about the listener's body, ability, religion, gender, or where they are. Offer alternatives ("eyes closed, or resting softly on one spot").
- Canadian/British spelling in written copy (favourite, colour); scripts are spoken, so spelling only matters for titles and descriptions.

## 2. Script structure

Every track has four parts. Proportions are of total runtime.

| Part | Share | What happens |
|---|---|---|
| **Arrive** | ~10% | Welcome, name what this track is for, permission to be as you are. Get comfortable. |
| **Settle** | ~20% | Breath and body: slow the breath a little, feel points of contact (chair, floor, bed). |
| **Core practice** | ~55% | The one technique this track is about (body scan, grounding, visualisation, noticing thoughts, intention). Longer silences live here. |
| **Return** | ~15% | Widen attention back to the room, small movement, one line to take into the next hour. Sleep tracks skip the "come back" and fade out instead. |

Rules:
- **One technique per track.** A 5-minute track that tries three things feels rushed.
- Name the practice early, in plain words: "For the next few minutes we'll count down through your senses."
- Short tracks (3 min) compress Arrive + Settle into about 40 seconds.
- End with a line that is useful afterwards, not a sign-off slogan.

## 3. Script file format and pause markers

One Markdown file per track: `docs/content/scripts/<theme-slug>/<NN>-<track-slug>.md`, e.g. `docs/content/scripts/anxiety-ease/01-panic-wave-sos.md`. The audio pipeline (MED-51) reads these files directly, so the format is strict.

```markdown
---
id: anxiety-ease-01
title: Panic Wave SOS
description: When your heart is racing. Three minutes to ride the wave.
theme: anxiety-ease
target_minutes: 3
technique: extended exhale
bed: rain-window-70bpm
status: draft        # draft | approved | recorded
---

## Arrive
If your heart is racing right now, you're in the right place.
[2]
We'll ride this wave together, one breath at a time.
[3]

## Settle
Let your feet find the floor.
[4]
...
```

- Front matter: `id` (theme slug + number), `title`, `description` (one line for the app's track page, at most 90 characters), `theme`, `target_minutes`, `technique`, `bed` (music bed name from the licence sheet, filled in once beds exist), `status`. Optional: `outro_seconds`, music after the last word (default 20; sleep tracks 60 or more).
- `## Arrive`, `## Settle`, `## Core`, `## Return` headings mark the four parts. Headings are not spoken.
- Each spoken line is one sentence and becomes one voice clip.
- `[N]` on its own line = N seconds of silence (music only). Whole or half seconds: `[4]`, `[1.5]`.
- No pause marker between two lines means the default gap of 1.5 s.
- `<!-- note -->` comments are for reviewers and never spoken.
- Numbers are written as words ("breathe in for four").
- No stage directions in the spoken text (no "*softly*"); delivery is set once for the whole voice.

## 4. Pacing and length

| Moment | Silence |
|---|---|
| Between sentences | 1.5–3 s |
| After a breath cue ("Breathe in.") | the length of that breath, 4–8 s |
| After an open instruction ("Notice how your hands feel.") | 10–30 s; up to 60 s in tracks of 12 min+ |
| Music before the first word | 6–10 s (set by the pipeline) |
| Music after the last word | 20–60 s (set by the pipeline; longer for sleep) |

Speaking rate: about 110 words a minute. Silence grows with track length.

| Track length | Spoken words (approx.) | Silence share |
|---|---|---|
| 3 min | 200–250 | ~25% |
| 5 min | 300–350 | ~35% |
| 7–8 min | 450–520 | ~40% |
| 10 min | 500–600 | ~45% |
| 12 min | 550–650 | ~50% |
| 15 min | 650–750 | ~55% |
| 20 min | 750–900 | ~60% |
| Sleep tracks (§7) | 300–500 | 70%+; the voice thins out towards the end |

These are starting targets; the pilot (MED-52) checks them by ear and they get adjusted here. The pipeline reports the real runtime; a script that lands outside ±15% of `target_minutes` is edited before it is recorded.

## 5. Words to use and avoid

**Use:** notice, let, allow, soften, settle, rest, arrive, gently, for now, if it feels okay, whatever is here, that's okay, come back, one more breath.

**Avoid:**

| Avoid | Why | Instead |
|---|---|---|
| "Relax!" / "Calm down" | Telling someone to calm down rarely helps | "Let your shoulders drop a little" |
| "Clear your mind" / "Empty your mind" | Impossible; people feel they failed | "Let thoughts come and go" |
| "You should feel…" | Sets an expectation they might miss | "You might notice…" |
| "Cure", "heal", "treat", "therapy", "fix your anxiety" | Medical claims (store rules, honesty) | "ease", "take the edge off", "a pause" |
| "Perfect", "correctly", "properly" | Turns rest into a test | "There's no right way to do this" |
| "Journey", "vibrations", "energy", "manifest", "universe" | Off-brand, vague | Plain, concrete words |
| Religious terms | Inclusive app | Neutral language |
| "Close your eyes" (as an order) | Not everyone feels safe with eyes closed | "Close your eyes, or let them rest on one spot" |
| "Breathe deeply" without limits | Can feel bad during panic | "A slow breath, only as deep as is comfortable" |
| Body parts as a must-feel ("feel your heart") | Can raise anxiety | "If you like, notice…" with an alternative anchor (hands, feet) |

## 6. Safe wording for anxiety, panic and low mood

Applies to every track, and strictly to Anxiety Ease, Stress Relief and anything about sleep or burnout.

1. **Not medical advice.** No track claims to diagnose, treat or cure. The app's onboarding and website carry the "not medical advice" line (MED-64); scripts don't repeat it every time.
2. **Choice and control.** Offer an alternative for each instruction that could feel uncomfortable: eyes open or closed, any posture, skip a body area, stop at any time. Say once per anxiety track: "You can stop or open your eyes whenever you need to."
3. **Gentle breathing only.** Longer out-breath than in-breath is fine (in four, out six). No breath holds longer than four seconds; no hyperventilation or "breath of fire" style exercises. Box breathing (four-four-four-four) is allowed with "only if it's comfortable, otherwise just breathe out slowly".
4. **Normalise, don't dismiss.** "Panic feels awful, and it passes." Not "There's nothing to worry about."
5. **Ground in the present.** Prefer external anchors (feet on the floor, sounds in the room, five things you can see) over inward ones during panic.
6. **No promises about outcomes.** "This might take the edge off" — not "this will stop your panic attack".
7. **Point to real help without alarm.** Anxiety Ease tracks 01 (Panic Wave SOS) and 10 (3 a.m. Mind), and the Burnout Check-In track, end with one line in the Return: "If this feeling comes often or gets too heavy, talking to a doctor or someone you trust can really help." No crisis numbers inside audio (they differ by country and go stale); the app's Help screen and website list them, e.g. in Canada and the US, call or text 988.
8. **No trauma prompts.** Don't ask listeners to revisit bad memories, imagine worst cases, or recall a specific person. Safe-place visualisations let the listener choose a real or imagined place, and allow "or simply notice the room you're in".
9. **No body judgements.** No weight, shape, food or "toxins" language.

## 7. Theme tone notes

| Theme | Listener | Tone | Typical techniques | Anchor imagery |
|---|---|---|---|---|
| **Stress Relief** | Anyone carrying a heavy day | Unhurried, permission-giving ("you can put it down for a minute") | Long exhale, body scan, shoulder and jaw release, rain listening | Rain on a window, a tape slowing down, a heavy bag set down |
| **Study Mode** | Students before, during and after studying or exams | Light, encouraging, a study buddy; no pressure talk about grades | Short resets, focus anchor (breath counting to ten), intention setting, wind-down | Desk lamp, pages turning, library hush, a cup of tea going cold |
| **Work Mode** | People who work long hours | Practical, respects their time; acknowledges the job without blaming it | Reset before meetings, boundary rituals (closing the laptop), desk stretches, check-in on energy | Closing a laptop lid, a commute window, a quiet office after hours |
| **Anxiety Ease** | People feeling anxious or panicky right now, or at 3 a.m. | Steady, slow, reassuring, very simple words; repeats key lines | Extended exhale, 5-4-3-2-1 senses, naming thoughts, worry shelf, safe place (with choice) | Waves that rise and fall, a steady lighthouse, a warm mug in both hands |
| **Calm Mind & Weekend Reset** | Anyone wanting slow, good time | Warm, a little playful, savouring | Gratitude, mindful coffee, noticing light, walking awareness, week review | Morning sun, coffee steam, golden hour, an unhurried walk |

Sleep tracks (Deep Unwind, Weightless, 3 a.m. Mind, Late-Night Study Wind-Down, Evening Unwind): no "come back to the room" ending; the voice gets quieter and less frequent towards the end, and the music runs on for at least 60 s.

## 8. Review checklist

Before a script moves from `draft` to `approved`:

- [ ] Four parts present; one technique.
- [ ] Spoken word count within the range for its length (§4).
- [ ] Every uncomfortable instruction has an alternative (§6.2).
- [ ] No words from the avoid list (§5).
- [ ] Breathing rules followed (§6.3).
- [ ] Help line present where required (§6.7).
- [ ] Read aloud once at a slow pace: no tongue-twisters, no long sentences.
- [ ] Title and `description` match the track.

Ibrahim approves scripts in batches of 10 (one theme at a time) by changing `status: draft` to `status: approved`, or by saying "approved" on the theme's Linear issue.
