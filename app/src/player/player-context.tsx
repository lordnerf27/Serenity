import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import type { Track } from '@/data/catalog';

import { resolveAudio } from './audio-source';
import { clampPosition, sleepStopPosition, type SleepTimer } from './player-math';

/**
 * One audio player for the whole app.
 *
 * It lives above the navigator so playback survives moving between screens — the mini-player
 * keeps going while you browse, which is the behaviour Ibrahim asked for (Spotify-style).
 *
 * `expo-audio` owns playback state and this context does not copy it: position, length, playing
 * and buffering are read straight from `useAudioPlayerStatus` on every render. The only state
 * held here is what the audio module has no opinion about — which catalog track is open, and the
 * sleep timer.
 *
 * API facts verified against the installed `expo-audio` 58.0.12 type declarations rather than
 * the docs (AGENTS.md): `useAudioPlayer(source, { updateInterval })`, `player.replace(source)`,
 * `player.seekTo(seconds)`, and an `AudioStatus` carrying `currentTime`, `duration`, `playing`,
 * `isLoaded`, `isBuffering` and `error`.
 */

type PlayerValue = {
  /** Null when nothing has been opened yet: the mini-player hides and /player redirects out. */
  track: Track | null;
  /** True while the stand-in recording is playing rather than this track's own (D25). */
  isSample: boolean;
  playing: boolean;
  /** Fetching or buffering — the UI shows the same spinner for both. */
  busy: boolean;
  /** Playback failure in the audio module's own words, or null. */
  error: string | null;
  positionSeconds: number;
  /** What the file reports, which is what the scrubber must use. 0 until known. */
  durationSeconds: number;
  sleepTimer: SleepTimer;
  openTrack: (track: Track) => void;
  togglePlay: () => void;
  seekTo: (seconds: number) => void;
  skip: (seconds: number) => void;
  setSleepTimer: (timer: SleepTimer) => void;
};

const PlayerContext = createContext<PlayerValue | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [track, setTrack] = useState<Track | null>(null);
  const [sleepTimer, setTimer] = useState<SleepTimer>(null);

  // Starts with no source: one long-lived player whose source is swapped with `replace`, rather
  // than a new player per track. Every track currently resolves to the same stand-in file, so
  // letting `useAudioPlayer` recreate the player when the URL changes would never fire.
  // 500ms is `expo-audio`'s default and smooth enough for a progress bar on a ten-minute track;
  // every update re-renders this provider, so there is no reason to ask for more.
  const player = useAudioPlayer(null, { updateInterval: 500 });
  const status = useAudioPlayerStatus(player);

  /**
   * The track position at which a minutes-based sleep timer should stop playback. "End of track"
   * needs nothing here — the track ending *is* the timer.
   *
   * Measured in the audio's own timeline, not the wall clock, so pausing for a while does not
   * eat the timer, and no background timer is needed. A timer set while the app is in the
   * background cannot fire until JavaScript runs again — the robust version of that is native
   * and belongs with the lock-screen controls (MED-35).
   */
  const stopAtRef = useRef<number | null>(null);

  // Keep playing when the screen locks or the app goes to the background, and over the silent
  // switch: a meditation stops being useful if it stops when the phone does. `doNotMix` so other
  // apps' audio does not play over the narration, and because the lock-screen controls in MED-35
  // require it. A failure here is not actionable by the user, so it is logged, not surfaced.
  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    }).catch((reason: unknown) => {
      console.warn('Could not configure the audio session', reason);
    });
  }, []);

  const openTrack = useCallback(
    (next: Track) => {
      setTrack(next);
      // A timer set for the evening survives the choice of track, but its stop position belongs
      // to the track it was set in, so it is measured again from the start of the new one.
      stopAtRef.current = sleepStopPosition(sleepTimer, 0);
      player.replace(resolveAudio(next).uri);
      // Safe before the file has loaded: both platforms start as soon as it is ready.
      player.play();
    },
    [player, sleepTimer],
  );

  const togglePlay = useCallback(() => {
    if (status.playing) {
      player.pause();
    } else {
      player.play();
    }
  }, [player, status.playing]);

  const seekTo = useCallback(
    (seconds: number) => {
      void player.seekTo(clampPosition(seconds, status.duration));
    },
    [player, status.duration],
  );

  const skip = useCallback(
    (seconds: number) => {
      void player.seekTo(clampPosition(status.currentTime + seconds, status.duration));
    },
    [player, status.currentTime, status.duration],
  );

  const setSleepTimer = useCallback(
    (timer: SleepTimer) => {
      setTimer(timer);
      stopAtRef.current = sleepStopPosition(timer, status.currentTime);
    },
    [status.currentTime],
  );

  // Stop at the sleep timer's position. Driven by the status updates rather than a timeout, so
  // it stays accurate across pauses and seeks.
  useEffect(() => {
    const stopAt = stopAtRef.current;
    if (stopAt === null || !status.playing || status.currentTime < stopAt) return;
    stopAtRef.current = null;
    setTimer(null);
    player.pause();
  }, [player, status.currentTime, status.playing]);

  const value = useMemo<PlayerValue>(
    () => ({
      track,
      isSample: track === null ? false : resolveAudio(track).isSample,
      playing: status.playing,
      busy: track !== null && (!status.isLoaded || status.isBuffering),
      error: status.error,
      positionSeconds: status.currentTime,
      durationSeconds: status.duration,
      sleepTimer,
      openTrack,
      togglePlay,
      seekTo,
      skip,
      setSleepTimer,
    }),
    [
      track,
      status.playing,
      status.isLoaded,
      status.isBuffering,
      status.error,
      status.currentTime,
      status.duration,
      sleepTimer,
      openTrack,
      togglePlay,
      seekTo,
      skip,
      setSleepTimer,
    ],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

/** Throws rather than returning null: every caller is inside the provider, mounted at the root. */
export function usePlayer(): PlayerValue {
  const value = useContext(PlayerContext);
  if (value === null) {
    throw new Error('usePlayer must be used inside PlayerProvider');
  }
  return value;
}
