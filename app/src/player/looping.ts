import type { AudioPlayer } from 'expo-audio';

/**
 * Turns looping on for a sleep sound and off for everything else.
 *
 * A function in its own module rather than a line in the player context for the same reason as
 * `sleep-fade.ts` (D32): `player.loop = x` is the only API `expo-audio` offers, and assigning to a
 * value a hook returned is what the React Compiler's `react-hooks/immutability` rule forbids inside
 * a component. (`loop` is a settable boolean on `AudioPlayer` in the installed 58.0.12
 * declarations.)
 */
export function setLooping(player: Pick<AudioPlayer, 'loop'>, loop: boolean): void {
  player.loop = loop;
}
