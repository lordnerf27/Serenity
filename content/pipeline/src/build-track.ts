// One command builds one track: script → voice → narration → mix → master → metadata.
//
//   npm run build-track -- <script.md> [--voice placeholder|elevenlabs] [--beds <dir>] [--out <dir>]
//
// Outputs <out>/<theme>/<slug>.m4a and <slug>.json; intermediate files and cached
// voice clips go to <out>/<theme>/<slug>.work/. Upload to storage is a later step (MED-29).
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { durationSeconds } from './ffmpeg.ts';
import type { Loudness } from './ffmpeg.ts';
import { DEFAULT_MIX, mixTrack } from './mix.ts';
import { buildNarration } from './narration.ts';
import { parseScript, spokenWordCount } from './script.ts';
import { voiceProvider } from './voice.ts';

const PIPELINE_DIR = path.resolve(import.meta.dirname, '..');
const DURATION_TOLERANCE = 0.15;

export interface BuildOptions {
  voice: string;
  bedsDir: string;
  outDir: string;
}

/** Fields match the `tracks` table (supabase/migrations) plus build details. */
export interface TrackMetadata {
  theme: string;
  slug: string;
  title: string;
  description: string;
  sort_order: number;
  duration_seconds: number;
  audio_key: string;
  voice: string;
  bed: string;
  spoken_words: number;
  loudness: Loudness;
  script_sha256: string;
  warnings: string[];
}

export async function buildTrack(scriptFile: string, options: BuildOptions): Promise<TrackMetadata> {
  const source = await readFile(scriptFile, 'utf8');
  const script = parseScript(source);
  const { meta } = script;

  const fileName = /^(\d+)-([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/.exec(path.basename(scriptFile));
  if (!fileName) throw new Error(`Script file name must look like 01-track-slug.md: ${scriptFile}`);
  if (path.basename(path.dirname(scriptFile)) !== meta.theme) {
    throw new Error(`Script is in folder "${path.basename(path.dirname(scriptFile))}" but its theme is "${meta.theme}"`);
  }
  const slug = fileName[2];

  const themeDir = path.join(options.outDir, meta.theme);
  const workDir = path.join(themeDir, `${slug}.work`);
  await mkdir(workDir, { recursive: true });

  const voice = voiceProvider(options.voice);
  const narration = path.join(workDir, 'narration.wav');
  const cues = await buildNarration(script, voice, workDir, narration);
  await writeFile(path.join(workDir, 'cues.json'), JSON.stringify(cues, null, 2));

  const audioFile = path.join(themeDir, `${slug}.m4a`);
  const loudness = await mixTrack(narration, path.join(options.bedsDir, `${meta.bed}.wav`), workDir, audioFile, {
    ...DEFAULT_MIX,
    outro: meta.outroSeconds,
  });
  const duration = await durationSeconds(audioFile);

  const warnings: string[] = [];
  if (meta.status === 'draft') warnings.push('Script is still a draft (status: draft)');
  const target = meta.targetMinutes * 60;
  if (Math.abs(duration - target) > target * DURATION_TOLERANCE) {
    warnings.push(`Runtime ${formatMinutes(duration)} is more than ${DURATION_TOLERANCE * 100}% off the ${meta.targetMinutes} min target`);
  }

  const metadata: TrackMetadata = {
    theme: meta.theme,
    slug,
    title: meta.title,
    description: meta.description,
    sort_order: Number.parseInt(fileName[1], 10),
    duration_seconds: Math.round(duration),
    audio_key: `${meta.theme}/${slug}.m4a`,
    voice: voice.id,
    bed: meta.bed,
    spoken_words: spokenWordCount(script),
    loudness,
    script_sha256: createHash('sha256').update(source).digest('hex'),
    warnings,
  };
  await writeFile(path.join(themeDir, `${slug}.json`), `${JSON.stringify(metadata, null, 2)}\n`);
  return metadata;
}

function formatMinutes(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`;
}

if (import.meta.main) {
  // Keys for the voice providers live in content/pipeline/.env, which git ignores. Loaded only
  // when the file is there: the placeholder voice needs no keys, and a build should not demand
  // one. Reading it only here, in the CLI, keeps the library side of the pipeline free of
  // environment surprises when it is imported by a test.
  const envFile = path.join(PIPELINE_DIR, '.env');
  if (existsSync(envFile)) process.loadEnvFile(envFile);

  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      voice: { type: 'string', default: 'placeholder' },
      beds: { type: 'string', default: path.join(PIPELINE_DIR, '..', 'beds') },
      out: { type: 'string', default: path.join(PIPELINE_DIR, 'build') },
    },
  });
  if (positionals.length !== 1) {
    console.error('Usage: npm run build-track -- <script.md> [--voice placeholder|elevenlabs] [--beds <dir>] [--out <dir>]');
    process.exit(1);
  }
  const metadata = await buildTrack(path.resolve(positionals[0]), {
    voice: values.voice,
    bedsDir: path.resolve(values.beds),
    outDir: path.resolve(values.out),
  });
  console.log(
    `${metadata.title}: ${formatMinutes(metadata.duration_seconds)}, ` +
      `${metadata.loudness.integrated.toFixed(1)} LUFS, ${metadata.loudness.truePeak.toFixed(1)} dBTP`,
  );
  for (const warning of metadata.warnings) console.warn(`Warning: ${warning}`);
}
