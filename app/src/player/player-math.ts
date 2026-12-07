/**
 * The player's arithmetic, kept pure so it can be tested without a device or an audio module.
 *
 * `expo-audio` owns playback state (position, length, playing, buffering) — duplicating it here
 * would give the app two sources of truth that drift. What lives in this file is only the maths
 * the UI does *on top of* that state: clamping a seek, filling a progress bar, counting down.
 */

/** Sleep timer settings from docs/design/README.md §2. `null` is off. */
export type SleepTimer = number | 'end-of-track' | null;

/** The minute options the sheet offers, in order. */
export const SLEEP_TIMER_MINUTES = [10, 20, 30, 45, 60] as const;

/** How far the ↺15 / 15↻ buttons move (design §2). */
export const SKIP_SECONDS = 15;

/**
 * Keep a position inside the track.
 *
 * Guards against a non-finite `seconds` as well as out-of-range ones: `expo-audio` reports a
 * duration of 0 before the file is loaded, and dividing by it elsewhere would give NaN.
 */
export function clampPosition(seconds: number, durationSeconds: number): number {
  if (!Number.isFinite(seconds) || seconds < 0) return 0;
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) return 0;
  return Math.min(seconds, durationSeconds);
}

/** How much of the scrubber is filled, 0–1. Zero while the length is still unknown. */
export function progressFraction(positionSeconds: number, durationSeconds: number): number {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) return 0;
  return clampPosition(positionSeconds, durationSeconds) / durationSeconds;
}

/** Seconds left, for the countdown on the right of the scrubber. */
export function remainingSeconds(positionSeconds: number, durationSeconds: number): number {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) return 0;
  return durationSeconds - clampPosition(positionSeconds, durationSeconds);
}

/** Where a tap or drag at `fraction` across the bar lands. */
export function seekTarget(fraction: number, durationSeconds: number): number {
  if (!Number.isFinite(fraction)) return 0;
  return clampPosition(fraction * durationSeconds, durationSeconds);
}

/** The label on the sleep-timer row: "Sleep timer: off" / "20 min" / "End of track". */
export function sleepTimerLabel(timer: SleepTimer): string {
  if (timer === null) return 'off';
  if (timer === 'end-of-track') return 'End of track';
  return `${timer} min`;
}

/**
 * The track position at which a sleep timer should stop playback, or null when there is nothing
 * to count down ("off", or "end of track", which needs no arithmetic).
 *
 * Deliberately measured in the audio's timeline rather than the wall clock: the timer then means
 * "this many more minutes of listening", so pausing to answer the door does not spend it.
 */
export function sleepStopPosition(timer: SleepTimer, positionSeconds: number): number | null {
  if (typeof timer !== 'number') return null;
  const from = Number.isFinite(positionSeconds) && positionSeconds > 0 ? positionSeconds : 0;
  return from + timer * 60;
}
