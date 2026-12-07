import {
  confirmationProblem,
  emailProblem,
  normalizeEmail,
  passwordProblem,
  MIN_PASSWORD_LENGTH,
} from '../auth-validate';

describe('emailProblem', () => {
  it('accepts an ordinary address', () => {
    expect(emailProblem('ibrahim@example.com')).toBeNull();
  });

  it('accepts addresses stricter checks get wrong', () => {
    expect(emailProblem('first.last+tag@sub.example.co.uk')).toBeNull();
    expect(emailProblem("o'brien@example.com")).toBeNull();
  });

  it('ignores surrounding spaces, which a keyboard adds for you', () => {
    expect(emailProblem('  ibrahim@example.com ')).toBeNull();
  });

  it('asks for the field when it is empty', () => {
    expect(emailProblem('')).toBe('Enter your email address.');
    expect(emailProblem('   ')).toBe('Enter your email address.');
  });

  it('catches the shapes that cannot be an address', () => {
    for (const bad of ['ibrahim', 'ibrahim@', '@example.com', 'ibrahim@example', 'a b@c.com']) {
      expect(emailProblem(bad)).not.toBeNull();
    }
  });
});

describe('passwordProblem', () => {
  it('accepts a password of the minimum length', () => {
    expect(passwordProblem('a'.repeat(MIN_PASSWORD_LENGTH))).toBeNull();
  });

  it('says how long it must be rather than just "too short"', () => {
    expect(passwordProblem('abc')).toBe(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
  });

  it('asks for the field when it is empty', () => {
    expect(passwordProblem('')).toBe('Enter a password.');
  });

  it('does not trim: spaces are legitimate characters in a password', () => {
    expect(passwordProblem('   a  ')).toBeNull();
  });
});

describe('confirmationProblem', () => {
  it('passes when the two match', () => {
    expect(confirmationProblem('lamp-light-9', 'lamp-light-9')).toBeNull();
  });

  it('catches a mismatch and an empty second box separately', () => {
    expect(confirmationProblem('lamp-light-9', 'lamp-light')).toBe(
      'The two passwords do not match.',
    );
    expect(confirmationProblem('lamp-light-9', '')).toBe('Type the password again.');
  });
});

describe('normalizeEmail', () => {
  it('makes one account out of the same address typed differently', () => {
    expect(normalizeEmail('  Me@Example.COM ')).toBe('me@example.com');
  });
});
