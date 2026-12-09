import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { useAuth } from '@/auth/auth-context';
import { supabase } from '@/lib/supabase';

/**
 * The signed-in person's favourite tracks (MED-39), held in the `favourites` table.
 *
 * Toggling is optimistic: the heart fills the moment it is tapped and the write follows. If the
 * write fails the heart is put back and the caller is told why — a heart that quietly springs
 * back would read as a bug.
 *
 * Tagged with the account it was loaded for, like the profile and the listening history.
 */

export type FavouritesStatus = 'loading' | 'ready' | 'error';

type FavouritesValue = {
  /** Track ids, most recently favourited first. */
  trackIds: string[];
  status: FavouritesStatus;
  reload: () => void;
  isFavourite: (trackId: string) => boolean;
  /** Resolves to the sentence to show on failure, or null on success. */
  toggle: (trackId: string) => Promise<string | null>;
};

const FavouritesContext = createContext<FavouritesValue | null>(null);

type Loaded = { userId: string; trackIds: string[] };

export function FavouritesProvider({ children }: { children: ReactNode }) {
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

    void client
      .from('favourites')
      .select('track_id')
      .order('created_at', { ascending: false })
      .overrideTypes<{ track_id: string }[], { merge: false }>()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          console.warn('Could not load favourites', error.message);
          setFailed(true);
          return;
        }
        setLoaded({ userId, trackIds: (data ?? []).map((row) => row.track_id) });
        setFailed(false);
      });
    return () => {
      cancelled = true;
    };
  }, [client, userId, attempt]);

  const reload = useCallback(() => {
    setFailed(false);
    setAttempt((count) => count + 1);
  }, []);

  const trackIds = useMemo(() => current?.trackIds ?? [], [current]);
  const favourites = useMemo(() => new Set(trackIds), [trackIds]);
  const isFavourite = useCallback((trackId: string) => favourites.has(trackId), [favourites]);

  const toggle = useCallback(
    async (trackId: string): Promise<string | null> => {
      if (client === null || userId === null || current === null) {
        return 'Favourites are not available right now.';
      }
      const adding = !favourites.has(trackId);
      const apply = (add: boolean) =>
        setLoaded((previous) => {
          if (previous === null || previous.userId !== userId) return previous;
          const rest = previous.trackIds.filter((id) => id !== trackId);
          return { userId, trackIds: add ? [trackId, ...rest] : rest };
        });

      apply(adding);
      const { error } = adding
        ? await client.from('favourites').insert({ track_id: trackId })
        : await client.from('favourites').delete().eq('track_id', trackId);
      if (error) {
        console.warn('Could not save a favourite', error.message);
        apply(!adding);
        return adding
          ? 'Could not add this to your favourites. Check your connection.'
          : 'Could not remove this from your favourites. Check your connection.';
      }
      return null;
    },
    [client, current, favourites, userId],
  );

  const value = useMemo<FavouritesValue>(
    () => ({
      trackIds,
      status: current !== null ? 'ready' : failed || client === null ? 'error' : 'loading',
      reload,
      isFavourite,
      toggle,
    }),
    [trackIds, current, failed, client, reload, isFavourite, toggle],
  );

  return <FavouritesContext.Provider value={value}>{children}</FavouritesContext.Provider>;
}

export function useFavourites(): FavouritesValue {
  const value = useContext(FavouritesContext);
  if (value === null) {
    throw new Error('useFavourites must be used inside FavouritesProvider');
  }
  return value;
}
