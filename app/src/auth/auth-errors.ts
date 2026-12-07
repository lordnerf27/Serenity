/**
 * Supabase's auth errors, said in plain words.
 *
 * Its messages are written for developers ("Invalid login credentials", "AuthApiError: over
 * request rate limit") and a few leak implementation detail. Design §2 asks for "a plain sentence
 * about what failed plus Try again; never a code or stack trace", so every error the app can
 * actually provoke is mapped by its stable `code`, and anything unmapped falls back to a sentence
 * that still tells the truth. The retry is the screen's own button, so each message only has to
 * say what happened and what would make it work.
 *
 * Codes are from the installed `@supabase/auth-js` `ErrorCode` union, not from memory.
 */

/** What the UI shows: one sentence, ending in a full stop, with no code or jargon in it. */
export type AuthProblem = { message: string };

const MESSAGES: Record<string, AuthProblem> = {
  invalid_credentials: {
    message: 'That email and password do not match an account. Check both, or reset your password.',
  },
  email_not_confirmed: {
    message: 'Confirm your email address first — look for the message we sent you.',
  },
  user_already_exists: {
    message: 'There is already an account with that email. Sign in instead.',
  },
  email_exists: {
    message: 'There is already an account with that email. Sign in instead.',
  },
  weak_password: {
    message: 'That password is too easy to guess. Try a longer one.',
  },
  same_password: {
    message: 'That is the password you already have. Choose a different one.',
  },
  over_email_send_rate_limit: {
    message: 'Too many emails for now. Wait a minute, then try again.',
  },
  over_request_rate_limit: {
    message: 'Too many attempts for now. Wait a minute, then try again.',
  },
  otp_expired: {
    message: 'That link has expired. Ask for a new one.',
  },
  user_banned: {
    message: 'This account is locked. Get in touch and we will sort it out.',
  },
  signup_disabled: {
    message: 'New accounts are turned off at the moment.',
  },
  email_provider_disabled: {
    message: 'Signing in with an email address is turned off at the moment.',
  },
  validation_failed: {
    message: 'Check the details above and try again.',
  },
  email_address_invalid: {
    message: 'That email address was rejected. Check for a typo.',
  },
  request_timeout: {
    message: 'That took too long. Check your connection and try again.',
  },
};

/** Shown when the request never reached Supabase at all. */
export const OFFLINE_PROBLEM: AuthProblem = {
  message: 'Could not reach the internet. Check your connection and try again.',
};

/** Shown when the app was built without Supabase keys — nothing the person can fix. */
export const NOT_CONFIGURED_PROBLEM: AuthProblem = {
  message:
    'Signing in is not set up in this build yet. Everything else works; the catalog and player do not need an account.',
};

/**
 * `code` is the Supabase error code when there is one. `status` separates "the server said no"
 * from "there was no server": auth-js gives a network failure neither.
 */
export function authProblem(code: string | undefined, status: number | undefined): AuthProblem {
  if (code !== undefined && code in MESSAGES) {
    return MESSAGES[code];
  }
  if (status === undefined) {
    return OFFLINE_PROBLEM;
  }
  if (status >= 500) {
    return { message: 'Something went wrong at our end. Try again in a moment.' };
  }
  return { message: 'That did not work. Check the details above and try again.' };
}
