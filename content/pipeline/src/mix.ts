// Music bed + narration → mastered track.
import path from 'node:path';

import { durationSeconds, ffmpeg, measureLoudness, medianMomentaryLoudness, SAMPLE_RATE } from './ffmpeg.ts';
import type { Loudness } from './ffmpeg.ts';

export interface MixSettings {
  /** Music before the first word, seconds. */
  intro: number;
  /** Music after the last word, seconds. */
  outro: number;
  /** How far the bed sits under the voice, LU. */
  bedBelowVoice: number;
  /** How far the bed dips while the voice speaks, dB. */
  duck: number;
  fadeIn: number;
  fadeOut: number;
  /** Crossfade used to make the bed loop seamlessly, seconds. */
  loopCrossfade: number;
  targetLufs: number;
  maxTruePeak: number;
}

export const DEFAULT_MIX: MixSettings = {
  intro: 8,
  outro: 20,
  bedBelowVoice: 14,
  duck: 4,
  fadeIn: 6,
  fadeOut: 10,
  loopCrossfade: 4,
  targetLufs: -16,
  maxTruePeak: -1.5,
};

const LUFS_TOLERANCE = 0.3;
const MAX_MASTER_PASSES = 8;

export async function mixTrack(narration: string, bed: string, workDir: string, outFile: string, settings: MixSettings): Promise<Loudness> {
  const total = settings.intro + (await durationSeconds(narration)) + settings.outro;

  const loop = path.join(workDir, 'bed-loop.wav');
  await makeSeamlessLoop(bed, loop, settings.loopCrossfade);

  // Bed looped to full length with a 2.5 kHz dip that leaves room for the voice.
  const bedFull = path.join(workDir, 'bed-full.wav');
  await ffmpeg([
    '-stream_loop', '-1', '-i', loop, '-t', String(total),
    '-af', `aresample=${SAMPLE_RATE},aformat=channel_layouts=stereo,equalizer=f=2500:t=q:w=1:g=-3`,
    '-c:a', 'pcm_s24le', bedFull,
  ]);

  // Voice in stereo, starting after the intro, padded to full length.
  const delayMs = Math.round(settings.intro * 1000);
  const voiceFull = path.join(workDir, 'voice-full.wav');
  await ffmpeg([
    '-i', narration,
    '-af', `aresample=${SAMPLE_RATE},aformat=channel_layouts=stereo,adelay=${delayMs}|${delayMs},apad=whole_dur=${total}`,
    '-c:a', 'pcm_s24le', voiceFull,
  ]);

  const bedGain = (await medianMomentaryLoudness(voiceFull)) - settings.bedBelowVoice - (await medianMomentaryLoudness(bedFull));
  const ratio = Math.max(1.2, 1 + settings.duck / 6);
  const mixed = path.join(workDir, 'mix.wav');
  await ffmpeg([
    '-i', bedFull, '-i', voiceFull,
    '-filter_complex', [
      '[1:a]asplit=2[voice][sidechain]',
      `[0:a]volume=${bedGain.toFixed(2)}dB[bed]`,
      `[bed][sidechain]sidechaincompress=threshold=0.03:ratio=${ratio.toFixed(2)}:attack=80:release=1200:knee=6,` +
        `afade=t=in:d=${settings.fadeIn},afade=t=out:st=${total - settings.fadeOut}:d=${settings.fadeOut}[ducked]`,
      '[voice][ducked]amix=inputs=2:normalize=0:duration=first[out]',
    ].join(';'),
    '-map', '[out]', '-c:a', 'pcm_s24le', mixed,
  ]);

  return master(mixed, outFile, settings.targetLufs, settings.maxTruePeak);
}

/** Crossfades the end of the bed into its start (equal power) so it repeats without a seam. */
async function makeSeamlessLoop(input: string, output: string, crossfade: number): Promise<void> {
  const length = await durationSeconds(input);
  const loopEnd = length - crossfade;
  if (loopEnd <= crossfade) throw new Error(`Music bed ${input} is too short to loop with a ${crossfade}s crossfade`);
  await ffmpeg([
    '-i', input,
    '-filter_complex', [
      `aresample=${SAMPLE_RATE},asplit=3[a][b][c]`,
      `[a]atrim=start=${crossfade}:end=${loopEnd},asetpts=PTS-STARTPTS[body]`,
      `[b]atrim=start=${loopEnd},asetpts=PTS-STARTPTS,afade=t=out:d=${crossfade}:curve=qsin[tail]`,
      `[c]atrim=end=${crossfade},asetpts=PTS-STARTPTS,afade=t=in:d=${crossfade}:curve=qsin[head]`,
      '[tail][head]amix=inputs=2:normalize=0[seam]',
      '[body][seam]concat=n=2:v=0:a=1[out]',
    ].join(';'),
    '-map', '[out]', '-c:a', 'pcm_s24le', output,
  ]);
}

/**
 * Gain + true-peak limiter, repeated until loudness and peak are on target.
 * Not ffmpeg's loudnorm: it switches to dynamic mode on peaky input and makes ambient beds pump.
 */
async function master(input: string, output: string, targetLufs: number, maxTruePeak: number): Promise<Loudness> {
  let gain = targetLufs - (await measureLoudness(input)).integrated;
  let ceiling = maxTruePeak - 0.5;
  for (let pass = 1; pass <= MAX_MASTER_PASSES; pass++) {
    await ffmpeg([
      '-i', input,
      '-af', `volume=${gain.toFixed(2)}dB,aresample=192000,alimiter=limit=${10 ** (ceiling / 20)}:level=0:latency=1:attack=5:release=100,aresample=${SAMPLE_RATE}`,
      '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', output,
    ]);
    const result = await measureLoudness(output);
    if (Math.abs(result.integrated - targetLufs) <= LUFS_TOLERANCE && result.truePeak <= maxTruePeak) return result;
    gain += targetLufs - result.integrated;
    if (result.truePeak > maxTruePeak) ceiling = Math.max(maxTruePeak - 3, ceiling - (result.truePeak - maxTruePeak + 0.1));
  }
  throw new Error(`Could not master ${output} to ${targetLufs} LUFS / ${maxTruePeak} dBTP in ${MAX_MASTER_PASSES} passes`);
}
