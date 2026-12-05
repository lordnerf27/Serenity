// Voice clips + scripted silences → one narration WAV.
import { createHash } from 'node:crypto';
import { access, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { durationSeconds, ffmpeg, SAMPLE_RATE } from './ffmpeg.ts';
import type { Script } from './script.ts';
import type { VoiceProvider } from './voice.ts';

export interface Cue {
  start: number;
  end: number;
  text: string;
}

/**
 * Synthesises each line (reusing clips already made for the same text and voice),
 * cleans it up, and joins everything with the script's silences.
 */
export async function buildNarration(script: Script, voice: VoiceProvider, workDir: string, outFile: string): Promise<Cue[]> {
  const clipsDir = path.join(workDir, 'clips');
  const partsDir = path.join(workDir, 'parts');
  await mkdir(clipsDir, { recursive: true });
  await mkdir(partsDir, { recursive: true });

  const parts: string[] = [];
  const cues: Cue[] = [];
  let position = 0;

  for (const [index, item] of script.items.entries()) {
    const part = path.join(partsDir, `${String(index).padStart(3, '0')}.wav`);
    if (item.kind === 'pause') {
      await ffmpeg(['-f', 'lavfi', '-i', `anullsrc=r=${SAMPLE_RATE}:cl=mono`, '-t', String(item.seconds), '-c:a', 'pcm_s24le', part]);
      position += item.seconds;
    } else {
      const raw = path.join(clipsDir, `${createHash('sha256').update(`${voice.id}\n${item.text}`).digest('hex').slice(0, 16)}.wav`);
      if (!(await exists(raw))) await voice.synthesize(item.text, raw);
      await cleanClip(raw, part);
      const length = await durationSeconds(part);
      cues.push({ start: position, end: position + length, text: item.text });
      position += length;
    }
    parts.push(part);
  }

  const list = path.join(partsDir, 'list.txt');
  await writeFile(list, parts.map((part) => `file '${path.resolve(part).replaceAll('\\', '/')}'`).join('\n'));
  await ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-c:a', 'pcm_s24le', outFile]);
  return cues;
}

/** 48 kHz mono, rumble removed, edge silence trimmed, 15 ms fades against clicks. */
async function cleanClip(input: string, output: string): Promise<void> {
  const trim = (keep: number) => `silenceremove=start_periods=1:start_duration=${keep}:start_threshold=-50dB`;
  await ffmpeg([
    '-i', input,
    '-af', [
      `aresample=${SAMPLE_RATE}`, 'aformat=channel_layouts=mono', 'highpass=f=80',
      trim(0.05), 'areverse', trim(0.15), 'areverse',
      'afade=t=in:d=0.015', 'areverse', 'afade=t=in:d=0.015', 'areverse',
    ].join(','),
    '-c:a', 'pcm_s24le', output,
  ]);
}

async function exists(file: string): Promise<boolean> {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}
