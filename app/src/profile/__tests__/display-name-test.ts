import {
  displayNameProblem,
  greetingName,
  MAX_DISPLAY_NAME,
  normalizeDisplayName,
} from '../display-name';

describe('displayNameProblem', () => {
  it('accepts ordinary names, including ones a stricter rule would reject', () => {
    for (const name of ['Ibrahim', "O'Brien", 'Jean-Luc', 'Ibrahim Kazi Bashir', '李雷']) {
      expect(displayNameProblem(name)).toBeNull();
    }
  });

  it('rejects nothing at all', () => {
    expect(displayNameProblem('')).not.toBeNull();
    expect(displayNameProblem('   ')).not.toBeNull();
  });

  it('rejects a name long enough to break the greeting, and says the limit', () => {
    expect(displayNameProblem('a'.repeat(MAX_DISPLAY_NAME))).toBeNull();
    expect(displayNameProblem('a'.repeat(MAX_DISPLAY_NAME + 1))).toContain(`${MAX_DISPLAY_NAME}`);
  });
});

describe('normalizeDisplayName', () => {
  it('tidies spacing without touching the name itself', () => {
    expect(normalizeDisplayName('  Ibrahim   Kazi  ')).toBe('Ibrahim Kazi');
    expect(normalizeDisplayName('ibrahim')).toBe('ibrahim');
  });
});

describe('greetingName', () => {
  it('greets you by your first name', () => {
    expect(greetingName('Ibrahim Kazi Bashir')).toBe('Ibrahim');
    expect(greetingName('  Ibrahim ')).toBe('Ibrahim');
  });

  it('has no name to use when none is set or it is only spaces', () => {
    expect(greetingName(null)).toBeNull();
    expect(greetingName('   ')).toBeNull();
  });
});
