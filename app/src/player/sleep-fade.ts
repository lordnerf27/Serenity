import type { AudioPlayer } from 'expo-audio';

import { fadeVolume, SLEEP_FADE_SECONDS } from './player-math';

/**
 * The sleep timer's fade-out, kept out of the player context on purpose.
 *
 * Two reasons. First, `expo-audio` exposes volume as a settable property (`player.volume = 0.5`
 * is the documented API — there is no setter method), and assigning to a property of a value a
 * hook returned is exactly what the React Compiler's immutability rule forbids inside a
 * component; the compiler cannot know an `AudioPlayer` is a native object whose volume no render
 * depends on. Second, a volume ramp is testable on its own, and here it is: `player` is narrowed
 * to the two members it touches, and the clock is injectable.
 */

/**
 * How often the volume changes during the fade.
 *
 * Not driven by the playback status, which arrives every 500 ms: twenty volume steps across a
 * ten-second fade are heard as a staircase rather than a fade.
 */
export const FADE_TICK_MS = 100;

/** What the fade needs from the player. Everything else about it is irrelevant here. */
export type Fadeable = Pick<AudioPlayer, 'volume' | 'pause'>;

export interface SleepFade {
  /** Stops the ramp early and puts the volume back, so the next play is not silent. */
  cancel(): void;
}

/**
 * Ramps the volume down to silence, pauses, and restores the volume — then calls `onFinished`.
 *
 * Driven by the wall clock rather than by counting ticks, so a late or coalesced timer shortens
 * the fade instead of stretching it past the time the listener asked to stop at.
 */
export function startSleepFade(
  player: Fadeable,
  onFinished: () => void,
  now: () => number = Date.now,
): SleepFade {
  const startedAt = now();
  let ticker: ReturnType<typeof setInterval> | null = null;

  function stopTicking(): void {
    if (ticker !== null) clearInterval(ticker);
    ticker = null;
  }

  ticker = setInterval(() => {
    const secondsIntoFade = (now() - startedAt) / 1000;
    if (secondsIntoFade < SLEEP_FADE_SECONDS) {
      player.volume = fadeVolume(secondsIntoFade);
      return;
    }
    // Paused before the volume goes back, or the last moment would be a blip at full volume.
    player.pause();
    stopTicking();
    player.volume = 1;
    onFinished();
  }, FADE_TICK_MS);

  return {
    cancel() {
      stopTicking();
      player.volume = 1;
    },
  };
}
