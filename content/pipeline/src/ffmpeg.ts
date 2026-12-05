// Thin wrappers around the ffmpeg and ffprobe command-line tools.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export const SAMPLE_RATE = 48000;

/** Runs ffmpeg and returns its stderr (where ffmpeg writes its measurements). */
export async function ffmpeg(args: string[]): Promise<string> {
  try {
    const { stderr } = await execFileAsync('ffmpeg', ['-nostdin', '-hide_banner', '-y', ...args], {
      maxBuffer: 256 * 1024 * 1024,
    });
    return stderr;
  } catch (error) {
    const stderr = (error as { stderr?: string }).stderr ?? '';
    throw new Error(`ffmpeg ${args.join(' ')}\n${stderr.slice(-1500)}`, { cause: error });
  }
}

export async function durationSeconds(file: string): Promise<number> {
  const { stdout } = await execFileAsync('ffprobe', [
    '-v', 'error',
    '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1',
    file,
  ]);
  return Number.parseFloat(stdout.trim());
}

export interface Loudness {
  /** Integrated loudness, LUFS. */
  integrated: number;
  /** True peak, dBTP. */
  truePeak: number;
}

export async function measureLoudness(file: string): Promise<Loudness> {
  const log = await ffmpeg(['-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const summary = log.slice(log.lastIndexOf('Summary:'));
  return {
    integrated: matchNumber(summary, /I:\s+(-?[\d.]+|-inf)\s+LUFS/),
    truePeak: matchNumber(summary, /True peak:\s+Peak:\s+(-?[\d.]+|-inf)/),
  };
}

/** Median momentary loudness above a floor: a level for material with long quiet gaps. */
export async function medianMomentaryLoudness(file: string, floor = -45): Promise<number> {
  const log = await ffmpeg(['-v', 'verbose', '-i', file, '-af', 'ebur128=framelog=verbose', '-f', 'null', '-']);
  const values = [...log.matchAll(/ M:\s*(-?[\d.]+)/g)]
    .map((match) => Number.parseFloat(match[1]))
    .filter((value) => value > floor)
    .sort((a, b) => a - b);
  return values.length > 0 ? values[Math.floor(values.length / 2)] : floor;
}

function matchNumber(text: string, pattern: RegExp): number {
  const match = pattern.exec(text);
  if (!match) throw new Error(`Could not find ${pattern} in ffmpeg output`);
  return match[1] === '-inf' ? Number.NEGATIVE_INFINITY : Number.parseFloat(match[1]);
}
