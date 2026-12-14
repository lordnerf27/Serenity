import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { useAuth } from '@/auth/auth-context';
import type { Persona } from '@/data/catalog';

import type { OnboardingAnswers } from './onboarding-answers';
import { readAnswers, writeAnswers } from './onboarding-store';

/**
 * Whether this account has been through onboarding, and its answers.
 *
 * Read once per sign-in rather than on every screen that wants the persona: the answers change
 * about once in an account's life, and Home asking for them on each render would be absurd.
 * Where they are read from, and how the device's copy and `profiles` are reconciled, is
 * `onboarding-store.ts`'s business and no screen's.
 *
 * Someone who is signed out has no answers and needs no onboarding — the question only makes
 * sense once there is an account to attach it to.
 *
 * What is stored is tagged with the account it was read for, rather than cleared when the account
 * changes. Signing out and in as someone else therefore cannot leave a window in which the new
 * account is shown the previous one's persona: a record for the wrong id simply does not count.
 */

type OnboardingValue = {
  /** True until the stored answers have been read, so the app can hold still instead of flashing. */
  isLoading: boolean;
  /** True when the questions still have to be asked. False while signed out. */
  needed: boolean;
  answers: OnboardingAnswers | null;
  /** `persona` is null when the question was skipped; that still finishes onboarding. */
  complete: (persona: Persona | null) => Promise<void>;
};

const OnboardingContext = createContext<OnboardingValue | null>(null);

type Loaded = { userId: string; answers: OnboardingAnswers | null };

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const current = loaded !== null && loaded.userId === userId ? loaded : null;

  useEffect(() => {
    if (userId === null) return;

    let cancelled = false;
    void readAnswers(userId).then((stored) => {
      if (!cancelled) {
        setLoaded({ userId, answers: stored });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const complete = useCallback(
    async (persona: Persona | null) => {
      if (userId === null) return;

      const answers: OnboardingAnswers = {
        persona,
        goals: persona === null ? [] : [persona],
        completedAt: new Date().toISOString(),
      };

      // Kept in memory whether or not the write succeeded: a phone with no room left, or no
      // signal, must not trap someone on the first question. The questions come back next launch,
      // which is a far smaller problem than an app you cannot get into.
      await writeAnswers(userId, answers);
      setLoaded({ userId, answers });
    },
    [userId],
  );

  const value = useMemo<OnboardingValue>(
    () => ({
      isLoading: userId !== null && current === null,
      needed: current !== null && current.answers === null,
      answers: current?.answers ?? null,
      complete,
    }),
    [userId, current, complete],
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

/** Throws rather than returning null: every caller is inside the provider, mounted at the root. */
export function useOnboarding(): OnboardingValue {
  const value = useContext(OnboardingContext);
  if (value === null) {
    throw new Error('useOnboarding must be used inside OnboardingProvider');
  }
  return value;
}
