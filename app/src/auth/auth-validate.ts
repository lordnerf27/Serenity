/**
 * What the app checks before it calls Supabase, kept pure so it can be tested without a network.
 *
 * The point is not to duplicate the server's rules: it is to answer an obvious mistake — a typo'd
 * email, a four-character password — immediately and in plain words, instead of after a round trip
 * that returns "Unable to validate email address: invalid format".
 *
 * Each function returns the sentence to show under the field, or null when the field is fine.
 */

/** Supabase's default minimum. Raising it here without raising it in the project would lock people out of their own accounts, so it stays in step with the dashboard (Authentication → Policies). */
export const MIN_PASSWORD_LENGTH = 6;

/**
 * Deliberately loose: one @, something either side, no spaces, a dot in the domain. Anything
 * stricter rejects addresses that really exist, and only the confirmation email can prove an
 * address is real anyway.
 */
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function emailProblem(email: string): string | null {
  const trimmed = email.trim();
  if (trimmed.length === 0) return 'Enter your email address.';
  if (!EMAIL_SHAPE.test(trimmed))
    return 'That does not look like an email address. Check for a typo.';
  return null;
}

export function passwordProblem(password: string): string | null {
  if (password.length === 0) return 'Enter a password.';
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return null;
}

/** For the second password box on sign-up and on the reset screen. */
export function confirmationProblem(password: string, confirmation: string): string | null {
  if (confirmation.length === 0) return 'Type the password again.';
  if (password !== confirmation) return 'The two passwords do not match.';
  return null;
}

/**
 * Emails are stored lower-cased and without surrounding spaces, so "  Me@Example.com " and
 * "me@example.com" are one account rather than two.
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
