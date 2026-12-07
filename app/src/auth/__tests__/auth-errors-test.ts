import { authProblem, NOT_CONFIGURED_PROBLEM, OFFLINE_PROBLEM } from '../auth-errors';

describe('authProblem', () => {
  it('turns the common codes into something a person can act on', () => {
    expect(authProblem('invalid_credentials', 400).message).toContain('do not match an account');
    expect(authProblem('user_already_exists', 422).message).toContain('Sign in instead');
    expect(authProblem('email_not_confirmed', 400).message).toContain('Confirm your email');
    expect(authProblem('otp_expired', 403).message).toContain('expired');
  });

  it('reads a missing status as a missing connection: auth-js gives network failures neither', () => {
    expect(authProblem(undefined, undefined)).toEqual(OFFLINE_PROBLEM);
  });

  it('separates a fault at our end from the details being wrong', () => {
    expect(authProblem(undefined, 503).message).toContain('our end');
    expect(authProblem(undefined, 400).message).toContain('Check the details');
  });

  it('never leaks a code or a stack trace into a message (design §2)', () => {
    const messages = [
      authProblem('some_code_we_have_not_mapped', 400).message,
      authProblem(undefined, 500).message,
      authProblem(undefined, undefined).message,
      authProblem('invalid_credentials', 400).message,
      NOT_CONFIGURED_PROBLEM.message,
      OFFLINE_PROBLEM.message,
    ];
    for (const message of messages) {
      expect(message).not.toMatch(/_|AuthApiError|[0-9]{3}/);
      expect(message.endsWith('.')).toBe(true);
    }
  });
});
