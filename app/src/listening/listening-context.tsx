import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AppState } from 'react-native';

import { useAuth } from '@/auth/auth-context';
import { supabase } from '@/lib/supabase';

import { PlayRecorder } from './play-recorder';
import { fetchPlays, playStore } from './plays-api';
import {
  latestPlayByTrack,
  progressByTrack,
  resumePosition,
  withPlay,
  type Play,
  type TrackProgress,
} from './plays';

/**
 * The signed-in person's listening history (MED-38), for every screen that shows it — resume,
 * Continue listening, the marks on a theme page, History, Stats — and the recorder that adds to
 * it while the player plays.
 *
 * Loaded once per sign-in. After that it is kept current from the recorder rather than refetched:
 * every save the recorder makes is folded into the list here, so a tick appears on a theme page
 * the moment a track finishes, with no round trip.
 *
 * Like the profile, what was loaded is tagged with the account it belongs to, so signing in as
 * someone else never shows the previous person's history for a frame.
 */

export type ListeningStatus = 'loading' | 'ready' | 'error';

type ListeningValue = {
  /** Newest first. Empty while loading. */
  plays: Play[];
  status: ListeningStatus;
  reload: () => void;
  /** Null when this build cannot reach the database (D26): playback still works, unrecorded. */
  recorder: PlayRecorder | null;
  progressFor: (trackId: string) => TrackProgress;
  /** Where opening this track should start, in seconds. */
  resumeFrom: (trackId: string, durationSeconds: number) => number;
};

const ListeningContext = createContext<ListeningValue | null>(null);

type Loaded = { userId: string; plays: Play[] };

export function ListeningProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const client = supabase;

  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const current = loaded !== null && loaded.userId === userId ? loaded : null;

  useEffect(() => {
    if (client === null || userId === null) return;
    let cancelled = false;

    fetchPlays(client).then(
      (plays) => {
        if (cancelled) return;
        setLoaded({ userId, plays });
        setFailed(false);
      },
      (reason: unknown) => {
        console.warn('Could not load listening history', reason);
        if (!cancelled) setFailed(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [client, userId, attempt]);

  // One recorder per account, so a listen can never be saved against the wrong person.
  const recorder = useMemo(() => {
    if (client === null || userId === null) return null;
    return new PlayRecorder(playStore(client), (play) => {
      setLoaded((previous) =>
        previous !== null && previous.userId === userId
          ? { userId, plays: withPlay(previous.plays, play) }
          : previous,
      );
    });
  }, [client, userId]);

  // Save on the way to the background, and when the account changes (signing out included).
  useEffect(() => {
    if (recorder === null) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') recorder.flush();
    });
    return () => {
      subscription.remove();
      recorder.flush();
    };
  }, [recorder]);

  const reload = useCallback(() => {
    setFailed(false);
    setAttempt((count) => count + 1);
  }, []);

  const plays = useMemo(() => current?.plays ?? [], [current]);
  const progress = useMemo(() => progressByTrack(plays), [plays]);
  const latest = useMemo(() => latestPlayByTrack(plays), [plays]);

  const progressFor = useCallback((trackId: string) => progress.get(trackId) ?? null, [progress]);
  const resumeFrom = useCallback(
    (trackId: string, durationSeconds: number) =>
      resumePosition(latest.get(trackId), durationSeconds),
    [latest],
  );

  const value = useMemo<ListeningValue>(
    () => ({
      plays,
      status: current !== null ? 'ready' : failed || client === null ? 'error' : 'loading',
      reload,
      recorder,
      progressFor,
      resumeFrom,
    }),
    [plays, current, failed, client, reload, recorder, progressFor, resumeFrom],
  );

  return <ListeningContext.Provider value={value}>{children}</ListeningContext.Provider>;
}

export function useListening(): ListeningValue {
  const value = useContext(ListeningContext);
  if (value === null) {
    throw new Error('useListening must be used inside ListeningProvider');
  }
  return value;
}
