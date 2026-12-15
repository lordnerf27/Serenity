import type { Session } from '@supabase/supabase-js';
import { isAuthError } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { deleteAccount as deleteAccountData } from '@/account/delete-account';
import { supabase } from '@/lib/supabase';
import { cancelDailyReminder } from '@/reminders/reminder-schedule';

import { parseAuthLink } from './auth-deep-link';
import { authProblem, NOT_CONFIGURED_PROBLEM, type AuthProblem } from './auth-errors';
import { normalizeEmail } from './auth-validate';

/**
 * Who is signed in, and what the auth and Settings screens can do with the account.
 *
 * Supabase owns the session and persists it encrypted on the device
 * (`src/lib/large-secure-store.ts`), so this context stores no credentials and no copy of the
 * token: it subscribes to `onAuthStateChange` and re-exposes what it is told.
 *
 * Every action returns `AuthProblem | null` — the sentence to show, or null for success — rather
 * than throwing or returning Supabase's own error. The screens then have no error handling of
 * their own to get wrong, and no Supabase vocabulary reaches the person (design §2).
 *
 * API facts verified against the installed `@supabase/auth-js`, not the docs: `getSession`,
 * `onAuthStateChange`, `signInWithPassword`, `signUp`, `resetPasswordForEmail(email, {
 * redirectTo })`, `setSession({ access_token, refresh_token })`, `updateUser({ password })`, and
 * an `AuthError` carrying `code` and `status`.
 */

/** Where Supabase sends the browser back to after it has checked a password-reset token. */
const RESET_PASSWORD_PATH = 'reset-password';

type AuthValue = {
  session: Session | null;
  /** True until the stored session has been read: the app shows nothing rather than flashing the welcome screen at someone who is already signed in. */
  isLoading: boolean;
  signedIn: boolean;
  /** False when this build has no Supabase keys, so screens can say so instead of failing oddly. */
  canAuthenticate: boolean;
  /**
   * True from the moment a password-reset link is opened until the password is actually changed.
   * The link signs you in, so without this the app would drop you on Home with no idea that you
   * came to set a new password.
   */
  resettingPassword: boolean;
  signIn: (email: string, password: string) => Promise<AuthProblem | null>;
  /** Resolves to `{ needsConfirmation: true }` when the project requires a confirmation email, which leaves the person signed out until they click it. */
  signUp: (
    email: string,
    password: string,
  ) => Promise<{ problem: AuthProblem | null; needsConfirmation: boolean }>;
  sendPasswordReset: (email: string) => Promise<AuthProblem | null>;
  /** Only valid while `resettingPassword`, or for a signed-in person changing it in Settings. */
  changePassword: (password: string) => Promise<AuthProblem | null>;
  signOut: () => Promise<void>;
  /**
   * Deletes the account and all of its data for good, then signs this phone out. On failure
   * nothing has been deleted and the person stays signed in.
   */
  deleteAccount: () => Promise<AuthProblem | null>;
};

const AuthContext = createContext<AuthValue | null>(null);

/** Turns anything thrown or returned by Supabase into one sentence for the UI. */
function toProblem(error: unknown): AuthProblem {
  if (isAuthError(error)) {
    return authProblem(error.code, error.status);
  }
  // A failure before the request left the device: no code, no status.
  return authProblem(undefined, undefined);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = supabase;
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setLoading] = useState(client !== null);
  const [resettingPassword, setResettingPassword] = useState(false);

  // Read the stored session once, then follow it. `onAuthStateChange` also fires for the token
  // refreshes that happen while the app is open, so nothing else has to watch for expiry.
  useEffect(() => {
    if (client === null) return;

    let cancelled = false;

    client.auth
      .getSession()
      .then(({ data }) => {
        if (!cancelled) {
          setSession(data.session);
          setLoading(false);
        }
      })
      .catch(() => {
        // A session that cannot be read is a session we do not have.
        if (!cancelled) {
          setSession(null);
          setLoading(false);
        }
      });

    const { data } = client.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setLoading(false);
    });

    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, [client]);

  // A password-reset email opens the app on a `serenity://` link carrying the result in its
  // fragment. Signing in with those tokens is what makes the new password settable.
  //
  // Subscribed to directly rather than through `Linking.useURL()`: the link is an event from
  // outside React, and handling it in the listener keeps every state change in a callback instead
  // of in the body of an effect, where it would cause a cascading render.
  useEffect(() => {
    if (client === null) return;
    // Captured so the nested handler keeps the null check above, which TypeScript does not carry
    // into a hoisted function declaration.
    const auth = client.auth;

    function handle(url: string | null) {
      const link = parseAuthLink(url);
      if (link === null) return;

      if (link.kind === 'error') {
        // An expired or already-used link. There is no session to set, so the reset screen is
        // shown with the explanation rather than silently doing nothing.
        setResettingPassword(true);
        return;
      }

      void auth
        .setSession({ access_token: link.accessToken, refresh_token: link.refreshToken })
        .then(() => {
          if (link.type === 'recovery') {
            setResettingPassword(true);
          }
        });
    }

    // The link that launched the app from cold, and any that arrives while it is already running.
    void Linking.getInitialURL().then(handle);
    const subscription = Linking.addEventListener('url', (event) => handle(event.url));

    return () => subscription.remove();
  }, [client]);

  const signIn = useCallback<AuthValue['signIn']>(
    async (email, password) => {
      if (client === null) return NOT_CONFIGURED_PROBLEM;
      try {
        const { error } = await client.auth.signInWithPassword({
          email: normalizeEmail(email),
          password,
        });
        return error === null ? null : toProblem(error);
      } catch (reason: unknown) {
        return toProblem(reason);
      }
    },
    [client],
  );

  const signUp = useCallback<AuthValue['signUp']>(
    async (email, password) => {
      if (client === null) return { problem: NOT_CONFIGURED_PROBLEM, needsConfirmation: false };
      try {
        const { data, error } = await client.auth.signUp({
          email: normalizeEmail(email),
          password,
          options: {
            // Without this the confirmation link uses the project's Site URL, which is a web page (now
            // the notice, D46): the person would confirm in a browser and the phone would never hear about
            // it. Pointing it at the app's own scheme means the link opens the app and signs them
            // in, handled by the deep-link listener above.
            emailRedirectTo: Linking.createURL(''),
          },
        });
        if (error !== null) return { problem: toProblem(error), needsConfirmation: false };
        // With email confirmation on in the Supabase project, a successful sign-up returns a user
        // but no session: the account exists and is waiting for the link to be clicked.
        return { problem: null, needsConfirmation: data.session === null };
      } catch (reason: unknown) {
        return { problem: toProblem(reason), needsConfirmation: false };
      }
    },
    [client],
  );

  const sendPasswordReset = useCallback<AuthValue['sendPasswordReset']>(
    async (email) => {
      if (client === null) return NOT_CONFIGURED_PROBLEM;
      try {
        const { error } = await client.auth.resetPasswordForEmail(normalizeEmail(email), {
          // Built rather than hard-coded so it is right in the dev build, a preview build and the
          // store build without three strings to keep in step.
          redirectTo: Linking.createURL(RESET_PASSWORD_PATH),
        });
        return error === null ? null : toProblem(error);
      } catch (reason: unknown) {
        return toProblem(reason);
      }
    },
    [client],
  );

  const changePassword = useCallback<AuthValue['changePassword']>(
    async (password) => {
      if (client === null) return NOT_CONFIGURED_PROBLEM;
      try {
        const { error } = await client.auth.updateUser({ password });
        if (error !== null) return toProblem(error);
        setResettingPassword(false);
        return null;
      } catch (reason: unknown) {
        return toProblem(reason);
      }
    },
    [client],
  );

  const signOut = useCallback(async () => {
    if (client === null) return;
    // `local` so that losing the network does not leave someone stuck signed in on their own
    // device: the point of the button is to clear this phone.
    await client.auth.signOut({ scope: 'local' });
    // The reminder is this account's; the next person to sign in here should not get it. Their
    // own comes back from their profile when it loads (profile-context's `resolveReminder`).
    await cancelDailyReminder();
    setResettingPassword(false);
  }, [client]);

  const userId = session?.user.id ?? null;
  const deleteAccount = useCallback<AuthValue['deleteAccount']>(async () => {
    if (client === null) return NOT_CONFIGURED_PROBLEM;
    if (userId === null) return null;
    const problem = await deleteAccountData(userId);
    if (problem !== null) return problem;
    // Deleting the user ended every session on the server; this clears the phone's copy, which is
    // what returns the app to the welcome screen.
    await client.auth.signOut({ scope: 'local' });
    setResettingPassword(false);
    return null;
  }, [client, userId]);

  const value = useMemo<AuthValue>(
    () => ({
      session,
      isLoading,
      signedIn: session !== null,
      canAuthenticate: client !== null,
      resettingPassword,
      signIn,
      signUp,
      sendPasswordReset,
      changePassword,
      signOut,
      deleteAccount,
    }),
    [
      session,
      isLoading,
      client,
      resettingPassword,
      signIn,
      signUp,
      sendPasswordReset,
      changePassword,
      signOut,
      deleteAccount,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Throws rather than returning null: every caller is inside the provider, mounted at the root. */
export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (value === null) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return value;
}
