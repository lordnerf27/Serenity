import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { useAuth } from '@/auth/auth-context';
import { supabase } from '@/lib/supabase';

import { normalizeDisplayName } from './display-name';

/**
 * The signed-in person's row in `profiles`.
 *
 * Only `display_name` for now, because that is the only column of that table the app has anything
 * to say about: `avatar_emoji` waits for a picker, and the onboarding and reminder columns are
 * written but unapplied (MED-26, D27). The row itself is created by the `on_auth_user_created`
 * trigger at sign-up (D13), so this never inserts — it reads and updates.
 *
 * Verified live on 7 Dec rather than taken from the docs: `select=display_name` on `profiles`
 * answers 200 and `select=persona` answers 400, so the table has the old columns and not the new
 * ones.
 *
 * Like the onboarding answers, what has been read is tagged with the account it was read for, so
 * signing in as someone else cannot show the previous person's name for a frame.
 */

type ProfileValue = {
  /** Null when not loaded yet, or when the person has not set a name. */
  displayName: string | null;
  isLoading: boolean;
  /** Resolves to the sentence to show on failure, or null on success. */
  saveDisplayName: (name: string) => Promise<string | null>;
};

const ProfileContext = createContext<ProfileValue | null>(null);

type Loaded = { userId: string; displayName: string | null };

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const client = supabase;

  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const current = loaded !== null && loaded.userId === userId ? loaded : null;

  useEffect(() => {
    if (client === null || userId === null) return;

    let cancelled = false;

    void client
      .from('profiles')
      .select('display_name')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled) return;
        const row = data as { display_name: string | null } | null;
        // A missing row or a failed read both mean "no name to show", which costs only the
        // greeting. Nothing on this screen is worth an error banner over.
        setLoaded({ userId, displayName: row?.display_name ?? null });
      });

    return () => {
      cancelled = true;
    };
  }, [client, userId]);

  const saveDisplayName = useCallback(
    async (name: string) => {
      if (client === null || userId === null) {
        return 'Could not save your name in this build.';
      }

      const displayName = normalizeDisplayName(name);
      const { error } = await client
        .from('profiles')
        .update({ display_name: displayName })
        .eq('id', userId);

      if (error !== null) {
        return 'Could not save your name. Check your connection and try again.';
      }
      setLoaded({ userId, displayName });
      return null;
    },
    [client, userId],
  );

  const value = useMemo<ProfileValue>(
    () => ({
      displayName: current?.displayName ?? null,
      isLoading: userId !== null && current === null,
      saveDisplayName,
    }),
    [userId, current, saveDisplayName],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

/** Throws rather than returning null: every caller is inside the provider, mounted at the root. */
export function useProfile(): ProfileValue {
  const value = useContext(ProfileContext);
  if (value === null) {
    throw new Error('useProfile must be used inside ProfileProvider');
  }
  return value;
}
