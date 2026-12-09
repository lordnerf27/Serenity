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

/**
 * How long the sleep timer spends fading the audio out (MED-35).
 *
 * The fade ends *at* the chosen time rather than starting there, so "20 min" means twenty
 * minutes of listening. Ten seconds to match the fade the audio pipeline puts on the end of
 * every track (`content/pipeline/src/mix.ts`), so the two never sound like different apps.
 */
export const SLEEP_FADE_SECONDS = 10;

/**
 * Where the fade begins, in the track's timeline, for a timer that stops at `stopPosition`.
 *
 * Never before the current position matters: a timer set with less than the fade left simply
 * fades from wherever it is, rather than jumping the volume down.
 */
export function fadeStartPosition(stopPosition: number): number {
  return Math.max(0, stopPosition - SLEEP_FADE_SECONDS);
}

/**
 * The volume for a fade that is `secondsIntoFade` old, from 1 down to 0.
 *
 * Linear in amplitude, which is what ffmpeg's `afade` does by default and therefore what the
 * end of every track already sounds like.
 */
export function fadeVolume(secondsIntoFade: number, fadeSeconds = SLEEP_FADE_SECONDS): number {
  if (!Number.isFinite(fadeSeconds) || fadeSeconds <= 0) return 0;
  if (!Number.isFinite(secondsIntoFade) || secondsIntoFade <= 0) return 1;
  if (secondsIntoFade >= fadeSeconds) return 0;
  return 1 - secondsIntoFade / fadeSeconds;
}

/** The timer a sleep sound starts with when none is set (design §2, Sleep). */
export const SLEEP_SOUND_DEFAULT_TIMER = 30;

/**
 * How many times a looping sleep sound has wrapped back to its start.
 *
 * A loop's own position goes back to zero every lap, so on its own it cannot count down a
 * thirty-minute timer over a ten-minute loop. A jump back of more than half the loop is a wrap:
 * the player screen offers no scrubber or skip for sleep sounds, so nothing else moves a loop
 * backwards that far.
 */
export function lapsAfter(
  laps: number,
  previousSeconds: number,
  currentSeconds: number,
  durationSeconds: number,
): number {
  if (!(durationSeconds > 0)) return laps;
  return previousSeconds - currentSeconds > durationSeconds / 2 ? laps + 1 : laps;
}

/** Position along everything played so far, laps included — what the sleep timer measures. */
export function timelinePosition(
  laps: number,
  currentSeconds: number,
  durationSeconds: number,
): number {
  const lapLength = durationSeconds > 0 ? durationSeconds : 0;
  return laps * lapLength + (Number.isFinite(currentSeconds) ? currentSeconds : 0);
}

/**
 * How close to its starting point a newly opened file has to report before its status is trusted.
 *
 * `expo-audio`'s status does not say which file it describes, so for a moment after `replace` it
 * can still carry the previous track's position — near its end, perhaps, which would set off a
 * sleep timer's fade or count a lap that never happened. A new file always starts at the top, so
 * a position at or before the start (give or take one status interval) means the new file has
 * taken over.
 */
const NEW_SOURCE_TOLERANCE_SECONDS = 2;

export function isFromNewSource(positionSeconds: number, startSeconds: number): boolean {
  return positionSeconds <= startSeconds + NEW_SOURCE_TOLERANCE_SECONDS;
}
