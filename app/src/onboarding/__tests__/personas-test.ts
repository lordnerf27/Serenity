import { themes } from '@/data/catalog';

import { PERSONA_CHOICES, themeForPersona } from '../personas';

describe('PERSONA_CHOICES', () => {
  it('offers the five answers from the design, each exactly once', () => {
    expect(PERSONA_CHOICES.map((choice) => choice.persona)).toEqual([
      'student',
      'work',
      'anxiety',
      'stress',
      'relax',
    ]);
  });

  it('gives every answer a label and an emoji to tap', () => {
    for (const choice of PERSONA_CHOICES) {
      expect(choice.label.length).toBeGreaterThan(0);
      expect(choice.emoji.length).toBeGreaterThan(0);
    }
  });
});

describe('themeForPersona', () => {
  it('finds a theme for every answer, so no answer leads nowhere', () => {
    for (const choice of PERSONA_CHOICES) {
      expect(themeForPersona(choice.persona)).toBeDefined();
    }
  });

  it('matches the theme that claims that persona', () => {
    expect(themeForPersona('stress')?.slug).toBe('stress-relief');
    expect(themeForPersona('student')?.slug).toBe('study-mode');
  });

  it('has nothing to recommend when the question was skipped', () => {
    expect(themeForPersona(null)).toBeUndefined();
  });

  it('leaves no theme without a persona, which would make it unreachable from onboarding', () => {
    const claimed = new Set(PERSONA_CHOICES.map((choice) => choice.persona));
    for (const theme of themes) {
      expect(claimed.has(theme.persona)).toBe(true);
    }
  });
});
