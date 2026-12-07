import {
  requestNotificationPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';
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
import { Platform } from 'react-native';

import type { Track } from '@/data/catalog';

import { resolveAudio } from './audio-source';
import { LOCK_SCREEN_OPTIONS, lockScreenMetadata } from './lock-screen';
import {
  clampPosition,
  fadeStartPosition,
  sleepStopPosition,
  type SleepTimer,
} from './player-math';
import { startSleepFade, type SleepFade } from './sleep-fade';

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
 * `player.seekTo(seconds)`, an `AudioStatus` carrying `currentTime`, `duration`, `playing`,
 * `isLoaded`, `isBuffering` and `error`, and for MED-35 `setActiveForLockScreen(active,
 * metadata, options)`, `updateLockScreenMetadata`, `clearLockScreenControls` and a settable
 * `volume`.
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
   * eat the timer, and no background timer is needed: while audio plays, the status updates that
   * drive this keep arriving. Unverified on a real phone, which is the part of MED-35 that needs
   * a development build — if either OS suspends JavaScript during background playback, the fade
   * cannot run until the app is opened again.
   */
  const stopAtRef = useRef<number | null>(null);

  /** The running sleep-timer fade, or null when nothing is fading. */
  const fadeRef = useRef<SleepFade | null>(null);
  /**
   * Whether this player already owns the lock screen. Claimed on the first track rather than at
   * mount: until something is playing there is nothing to show, and the claim is what creates the
   * Android media notification.
   */
  const ownsLockScreenRef = useRef(false);

  /** Stops a fade in progress and puts the volume back, so the next play is not silent. */
  const cancelFade = useCallback(() => {
    fadeRef.current?.cancel();
    fadeRef.current = null;
  }, []);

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
      cancelFade();
      setTrack(next);
      // A timer set for the evening survives the choice of track, but its stop position belongs
      // to the track it was set in, so it is measured again from the start of the new one.
      stopAtRef.current = sleepStopPosition(sleepTimer, 0);
      player.replace(resolveAudio(next).uri);
      // Safe before the file has loaded: both platforms start as soon as it is ready.
      player.play();

      const metadata = lockScreenMetadata(next);
      if (ownsLockScreenRef.current) {
        player.updateLockScreenMetadata(metadata);
        return;
      }
      ownsLockScreenRef.current = true;
      player.setActiveForLockScreen(true, metadata, LOCK_SCREEN_OPTIONS);
      if (Platform.OS === 'android') {
        // Android 13+ shows no media notification without this permission, and on Android that
        // notification is what keeps background playback alive past about three minutes. Not
        // awaited: playback must not wait on a dialog, and a refusal only costs the controls.
        requestNotificationPermissionsAsync().catch((reason: unknown) => {
          console.warn('Could not ask about notifications', reason);
        });
      }
    },
    [cancelFade, player, sleepTimer],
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
      // Changing or clearing the timer part-way through its fade puts the volume back.
      cancelFade();
      setTimer(timer);
      stopAtRef.current = sleepStopPosition(timer, status.currentTime);
    },
    [cancelFade, status.currentTime],
  );

  // Fade out and stop at the sleep timer's position. Which position that is comes from the
  // playback status rather than a timeout, so it stays right across pauses and seeks; the fade
  // itself runs in `sleep-fade.ts`, for the reasons given there.
  //
  // The fade *ends* at the chosen time rather than starting there, so "20 min" means twenty
  // minutes of listening.
  useEffect(() => {
    const stopAt = stopAtRef.current;
    if (stopAt === null) return;
    if (!status.playing) {
      // Paused by hand, or by an interruption. Putting the volume back means resuming is not
      // silent; the timer itself is left alone, so it picks up where the listening did.
      cancelFade();
      return;
    }
    if (status.currentTime < fadeStartPosition(stopAt) || fadeRef.current !== null) return;

    fadeRef.current = startSleepFade(player, () => {
      fadeRef.current = null;
      stopAtRef.current = null;
      setTimer(null);
    });
  }, [cancelFade, player, status.currentTime, status.playing]);

  // Hand the lock screen back when the player goes away, so the phone does not keep showing a
  // track for an app that has stopped.
  useEffect(
    () => () => {
      cancelFade();
      player.clearLockScreenControls();
    },
    [cancelFade, player],
  );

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
