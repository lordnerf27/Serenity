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

import { useAuth } from '@/auth/auth-context';
import { findTheme, type Track } from '@/data/catalog';
import { useCatalog } from '@/data/catalog-context';
import { useListening } from '@/listening/listening-context';
import type { Mood } from '@/mood/moods';

import { resolveAudio } from './audio-source';
import { LOCK_SCREEN_OPTIONS, lockScreenMetadata } from './lock-screen';
import { setLooping } from './looping';
import {
  clampPosition,
  fadeStartPosition,
  isFromNewSource,
  lapsAfter,
  SLEEP_SOUND_DEFAULT_TIMER,
  sleepStopPosition,
  timelinePosition,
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
 * Opening a track also starts recording a listen (`src/listening/`) and resumes where the last
 * listen of it stopped (MED-38). Sleep sounds are the exception on both counts that matter: they
 * loop, they always start from the top, and they start with a 30-minute timer when none is set
 * (design §2, Sleep).
 *
 * What is open belongs to the account that opened it: signing out, or in as someone else, stops
 * the audio, hides the mini-player and gives the lock screen back, so nobody inherits the last
 * person's session.
 *
 * When a meditation plays to its end, everyone who asked through `onTrackFinished` is told, which
 * is how the completion screen (MED-41) appears wherever the person is in the app. A loop never
 * ends, and a sleep timer stops a track before its end, so neither triggers it.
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
  /** Playback failure in the audio module's own words, or null. Logged, never shown as is. */
  error: string | null;
  positionSeconds: number;
  /** What the file reports, which is what the scrubber must use. 0 until known. */
  durationSeconds: number;
  sleepTimer: SleepTimer;
  /** `moodBefore` is the mood check-in's answer from just before, saved with the listen. */
  openTrack: (track: Track, moodBefore?: Mood | null) => void;
  /** Calls `listener` with the track each time a meditation plays to its end. Returns the unsubscribe. */
  onTrackFinished: (listener: (track: Track) => void) => () => void;
  togglePlay: () => void;
  seekTo: (seconds: number) => void;
  skip: (seconds: number) => void;
  setSleepTimer: (timer: SleepTimer) => void;
};

const PlayerContext = createContext<PlayerValue | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const { catalog } = useCatalog();
  const { recorder, resumeFrom } = useListening();
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  // Tagged with the account, like the profile and the history, so a change of account hides the
  // track in the same render rather than one frame later.
  const [opened, setOpened] = useState<{ track: Track; userId: string | null } | null>(null);
  const track = opened !== null && opened.userId === userId ? opened.track : null;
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

  /**
   * Laps a looping sleep sound has completed, and the position last seen, so the sleep timer can
   * count across laps (`timelinePosition` in player-math). Always 0 laps for an ordinary track.
   */
  const lapsRef = useRef(0);
  const lastTimeRef = useRef(0);

  /** Where to seek once the new file has loaded — the resume position — or null. */
  const pendingSeekRef = useRef<number | null>(null);

  /**
   * Where the track just opened starts, until its own status arrives (`isFromNewSource`). While
   * set, the sleep timer and the lap count ignore the status, which may still be the old track's.
   */
  const awaitingStartRef = useRef<number | null>(null);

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

  const finishListenersRef = useRef(new Set<(track: Track) => void>());

  const onTrackFinished = useCallback((listener: (track: Track) => void) => {
    const listeners = finishListenersRef.current;
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const openTrack = useCallback(
    (next: Track, moodBefore: Mood | null = null) => {
      cancelFade();
      setOpened({ track: next, userId });

      const isSleepSound = next.kind === 'sleep';
      const start = isSleepSound ? 0 : resumeFrom(next.id, next.durationSeconds);
      pendingSeekRef.current = start > 0 ? start : null;
      awaitingStartRef.current = start;
      lapsRef.current = 0;
      lastTimeRef.current = 0;

      // A timer set for the evening survives the choice of track, but its stop position belongs
      // to the track it was set in, so it is measured again from where the new one starts.
      // A loop has no end, so "end of track" carried over from a meditation means nothing to it.
      const timer: SleepTimer =
        isSleepSound && typeof sleepTimer !== 'number' ? SLEEP_SOUND_DEFAULT_TIMER : sleepTimer;
      setTimer(timer);
      stopAtRef.current = sleepStopPosition(timer, start);

      setLooping(player, isSleepSound);
      player.replace(resolveAudio(next).uri);
      // Safe before the file has loaded: both platforms start as soon as it is ready.
      player.play();
      recorder?.begin(next.id, start, moodBefore);

      const metadata = lockScreenMetadata(next, findTheme(catalog, next.themeSlug));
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
    [cancelFade, catalog, player, recorder, resumeFrom, sleepTimer, userId],
  );

  // Resume: seek once the new file has loaded — and is reporting from the top, which tells its
  // status apart from the old file's (`isFromNewSource`).
  useEffect(() => {
    const target = pendingSeekRef.current;
    if (target === null || !status.isLoaded || !(status.duration > 0)) return;
    if (!isFromNewSource(status.currentTime, 0)) return;
    pendingSeekRef.current = null;
    void player.seekTo(clampPosition(target, status.duration));
  }, [player, status.currentTime, status.duration, status.isLoaded]);

  // `didJustFinish` is true for exactly one status update: the one where the file reached its end.
  // A sleep sound loops and so never reports it, but the check keeps that true by rule rather than
  // by a property of the audio module.
  useEffect(() => {
    if (!status.didJustFinish || track === null || track.kind === 'sleep') return;
    for (const listener of finishListenersRef.current) listener(track);
  }, [status.didJustFinish, track]);

  // The audio module's own words for a failure are for whoever reads the logs; the player screen
  // shows the person a plain sentence instead.
  useEffect(() => {
    if (status.error) console.warn('Playback failed', status.error);
  }, [status.error]);

  // Every status update goes to the recorder, which decides for itself when to save.
  useEffect(() => {
    recorder?.observe(status.currentTime, status.duration, status.playing);
  }, [recorder, status.currentTime, status.duration, status.playing]);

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
      stopAtRef.current = sleepStopPosition(
        timer,
        timelinePosition(lapsRef.current, status.currentTime, status.duration),
      );
    },
    [cancelFade, status.currentTime, status.duration],
  );

  // Fade out and stop at the sleep timer's position. Which position that is comes from the
  // playback status rather than a timeout, so it stays right across pauses and seeks; the fade
  // itself runs in `sleep-fade.ts`, for the reasons given there.
  //
  // The fade *ends* at the chosen time rather than starting there, so "20 min" means twenty
  // minutes of listening.
  useEffect(() => {
    const awaiting = awaitingStartRef.current;
    if (awaiting !== null) {
      if (!isFromNewSource(status.currentTime, awaiting)) return;
      awaitingStartRef.current = null;
      lastTimeRef.current = status.currentTime;
    }

    if (track?.kind === 'sleep') {
      lapsRef.current = lapsAfter(
        lapsRef.current,
        lastTimeRef.current,
        status.currentTime,
        status.duration,
      );
    }
    lastTimeRef.current = status.currentTime;

    const stopAt = stopAtRef.current;
    if (stopAt === null) return;
    if (!status.playing) {
      // Paused by hand, or by an interruption. Putting the volume back means resuming is not
      // silent; the timer itself is left alone, so it picks up where the listening did.
      cancelFade();
      return;
    }
    const position = timelinePosition(lapsRef.current, status.currentTime, status.duration);
    if (position < fadeStartPosition(stopAt) || fadeRef.current !== null) return;

    fadeRef.current = startSleepFade(player, () => {
      fadeRef.current = null;
      stopAtRef.current = null;
      setTimer(null);
    });
  }, [cancelFade, player, status.currentTime, status.duration, status.playing, track]);

  // Stop and hand the lock screen back when the account changes or the player goes away, so the
  // phone does not keep showing — or playing — a track for someone who is no longer here.
  useEffect(
    () => () => {
      cancelFade();
      player.pause();
      if (ownsLockScreenRef.current) {
        player.clearLockScreenControls();
        ownsLockScreenRef.current = false;
      }
    },
    [cancelFade, player, userId],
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
      onTrackFinished,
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
      onTrackFinished,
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
