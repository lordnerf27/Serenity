// End to end: builds the fixture track over a synthetic music bed with the placeholder voice.
import assert from 'node:assert/strict';
import { copyFile, mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';

import { buildTrack } from '../src/build-track.ts';
import { durationSeconds, ffmpeg, measureLoudness } from '../src/ffmpeg.ts';
import { DEFAULT_MIX } from '../src/mix.ts';

const SCRIPT = path.join(import.meta.dirname, 'fixtures', 'test-theme', '01-test-track.md');
let dir: string;

before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'serenity-pipeline-'));
  // 30 s of soft chord plus quiet noise, standing in for a Suno bed.
  await ffmpeg([
    '-f', 'lavfi', '-i', 'sine=f=220:d=30', '-f', 'lavfi', '-i', 'sine=f=277.18:d=30',
    '-f', 'lavfi', '-i', 'sine=f=329.63:d=30', '-f', 'lavfi', '-i', 'anoisesrc=color=brown:d=30:a=0.05',
    '-filter_complex', 'amix=inputs=4,tremolo=f=0.2:d=0.3,aformat=channel_layouts=stereo',
    '-ar', '48000', '-c:a', 'pcm_s24le', path.join(dir, 'test-bed.wav'),
  ]);
});

after(() => rm(dir, { recursive: true, force: true }));

test('builds a mastered track and its metadata', { timeout: 300_000 }, async () => {
  const outDir = path.join(dir, 'build');
  const metadata = await buildTrack(SCRIPT, { voice: 'placeholder', bedsDir: dir, outDir });
  const audio = path.join(outDir, 'test-theme', 'test-track.m4a');

  const loudness = await measureLoudness(audio);
  assert.ok(Math.abs(loudness.integrated - DEFAULT_MIX.targetLufs) <= 0.5, `loudness ${loudness.integrated}`);
  assert.ok(loudness.truePeak <= DEFAULT_MIX.maxTruePeak, `true peak ${loudness.truePeak}`);

  // intro + narration (13 s of scripted pauses + default gaps + ~13 s of speech) + 10 s outro
  const duration = await durationSeconds(audio);
  assert.ok(duration > 45 && duration < 70, `duration ${duration}`);

  assert.deepEqual(JSON.parse(await readFile(path.join(outDir, 'test-theme', 'test-track.json'), 'utf8')), metadata);
  assert.equal(metadata.slug, 'test-track');
  assert.equal(metadata.sort_order, 1);
  assert.equal(metadata.description, 'A short track for testing the pipeline.');
  assert.equal(metadata.audio_key, 'test-theme/test-track.m4a');
  assert.equal(metadata.voice, 'placeholder-v1');
  assert.equal(metadata.spoken_words, 31);
  assert.deepEqual(metadata.warnings, ['Script is still a draft (status: draft)']);

  const cues = JSON.parse(await readFile(path.join(outDir, 'test-theme', 'test-track.work', 'cues.json'), 'utf8'));
  assert.equal(cues.length, 6);
  assert.equal(cues[0].start, 0);
});

test('refuses a script whose folder does not match its theme', async () => {
  const misplaced = path.join(dir, 'other-theme', '01-test-track.md');
  await mkdir(path.dirname(misplaced), { recursive: true });
  await copyFile(SCRIPT, misplaced);
  await assert.rejects(buildTrack(misplaced, { voice: 'placeholder', bedsDir: dir, outDir: dir }), /folder "other-theme"/);
});
