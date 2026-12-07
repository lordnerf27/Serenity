import { parseAuthLink } from '../auth-deep-link';

describe('parseAuthLink', () => {
  it('reads the tokens out of a password-reset link', () => {
    const link = parseAuthLink(
      'serenity://reset-password#access_token=ey.abc&expires_in=3600&refresh_token=r-123&token_type=bearer&type=recovery',
    );
    expect(link).toEqual({
      kind: 'session',
      accessToken: 'ey.abc',
      refreshToken: 'r-123',
      type: 'recovery',
    });
  });

  it('reads an expired link as an error with the code that explains it', () => {
    expect(
      parseAuthLink(
        'serenity://reset-password#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired',
      ),
    ).toEqual({ kind: 'error', code: 'otp_expired' });
  });

  it('still reports an error with no error_code', () => {
    expect(parseAuthLink('serenity://reset-password#error=access_denied')).toEqual({
      kind: 'error',
      code: null,
    });
  });

  it('ignores the links that are not about auth, which is most of them', () => {
    expect(parseAuthLink(null)).toBeNull();
    expect(parseAuthLink('serenity://theme/stress-relief')).toBeNull();
    expect(parseAuthLink('serenity://player#nothing-useful=1')).toBeNull();
  });

  it('ignores a half-finished fragment rather than half-signing-in', () => {
    expect(parseAuthLink('serenity://reset-password#access_token=ey.abc&type=recovery')).toBeNull();
  });
});
