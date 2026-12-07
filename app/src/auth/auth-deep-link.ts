/**
 * Reading the link that a Supabase email opens the app with.
 *
 * The flow: `resetPasswordForEmail(email, { redirectTo })` mails a link to Supabase's own
 * `/auth/v1/verify` endpoint, which checks the token and then redirects to `redirectTo` — here a
 * `serenity://` link — carrying the result in the URL **fragment**:
 *
 *   serenity://reset-password#access_token=ey…&refresh_token=…&type=recovery
 *   serenity://reset-password#error=access_denied&error_code=otp_expired&error_description=…
 *
 * The fragment rather than the query string because that is how the implicit flow works, which is
 * what the client uses (no `flowType` is set, and PKCE's `?code=` needs a browser round trip the
 * app does not do). `detectSessionInUrl` is off, so nothing picks this apart for us.
 *
 * Kept pure and separate from the React code so the parsing — the part that is easy to get subtly
 * wrong — is tested directly.
 */

export type AuthLink =
  | { kind: 'session'; accessToken: string; refreshToken: string; type: string | null }
  | { kind: 'error'; code: string | null }
  | null;

/**
 * `null` for any link that is not one of Supabase's, which is most of them: a share link, or a
 * notification opening a track (MED-43). Those are the router's business, not this module's.
 */
export function parseAuthLink(url: string | null): AuthLink {
  if (url === null) return null;

  const hashAt = url.indexOf('#');
  if (hashAt === -1) return null;

  const fragment = new URLSearchParams(url.slice(hashAt + 1));

  const error = fragment.get('error');
  if (error !== null) {
    // `error_code` is the useful one ("otp_expired"); `error` is the broad OAuth category.
    return { kind: 'error', code: fragment.get('error_code') };
  }

  const accessToken = fragment.get('access_token');
  const refreshToken = fragment.get('refresh_token');
  if (accessToken === null || refreshToken === null) return null;

  return { kind: 'session', accessToken, refreshToken, type: fragment.get('type') };
}
