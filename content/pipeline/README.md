# Audio pipeline (MED-51)

Builds one finished track from one script with one command:

```
cd content/pipeline
npm install
npm run build-track -- ../../docs/content/scripts/<theme>/<NN>-<slug>.md
```

Needs Node 26+ (runs the TypeScript directly) and `ffmpeg` / `ffprobe` on the PATH.

## What it does

1. Reads the script (format: `docs/content/BIBLE.md` §3) and checks it: four sections, numbers written as words, no stage directions.
2. Voices each line as its own clip. Clips are cached by voice + text, so editing one line only re-voices that line.
3. Cleans each clip (48 kHz mono, 80 Hz high-pass, edge silence trimmed, 15 ms fades) and joins them with the script's pauses → `narration.wav` + `cues.json` (when each line is spoken).
4. Makes the music bed loop seamlessly (4 s equal-power crossfade) and stretches it to: 8 s intro + narration + outro (`outro_seconds`, default 20).
5. Dips the bed 3 dB at 2.5 kHz, sets it 14 LU under the voice, and ducks it ~4 dB while the voice speaks; 6 s fade in, 10 s fade out.
6. Masters to −16 LUFS, true peak ≤ −1.5 dBTP (gain + limiter, repeated until on target) and exports AAC 256 kbps `.m4a`.
7. Writes `<slug>.json`: the fields of the `tracks` table (theme, slug, title, description, sort order, duration, audio key, voice, bed) plus loudness, word count, script hash and warnings (draft script, runtime more than 15% off target).

Output goes to `content/pipeline/build/<theme>/` (not committed). Options: `--voice <name>`, `--beds <dir>`, `--out <dir>`.

## Inputs

- **Scripts**: `docs/content/scripts/<theme>/<NN>-<slug>.md`. The folder name must match the script's `theme`.
- **Music beds**: `content/beds/<bed>.wav`, where `<bed>` is the script's `bed` field. Beds are licensed audio and are not committed to git.
- **Voice**: `--voice placeholder` (default) makes speech-shaped noise lasting as long as each line would take to say. It proves timing and the mix without a paid API.
  `--voice elevenlabs` is the real narration; it reads its settings from `content/pipeline/.env` (see `.env.example`) and needs at least `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID`. Clips are cached by voice id *and* settings, so a build re-run after a key arrives only pays for lines it has not voiced.

## Not built yet

| Step | Waiting on |
|---|---|
| Real narration (the provider is built; nothing has been voiced) | API key (MED-11) and the chosen voice (MED-49) |
| Upload `.m4a` to storage | Cloudflare R2 bucket (MED-29) |
| Write metadata into the `tracks` table | Migrations applied (MED-21, MED-25) |

## Checks

`npm run check` type-checks and runs the tests, including an end-to-end build of `test/fixtures/test-theme/01-test-track.md` over a synthetic bed that asserts loudness, true peak, runtime and metadata.
