import { AVATARS, avatarName, avatarOrDefault, DEFAULT_AVATAR } from '../avatar';

describe('avatar', () => {
  it('offers the legacy web app’s sixteen, each once and each named', () => {
    expect(AVATARS).toHaveLength(16);
    expect(new Set(AVATARS.map((option) => option.emoji)).size).toBe(16);
    expect(AVATARS.every((option) => option.name.length > 0)).toBe(true);
  });

  it('keeps a stored avatar from the set and replaces anything else with the default', () => {
    expect(avatarOrDefault('🌙')).toBe('🌙');
    expect(avatarOrDefault(null)).toBe(DEFAULT_AVATAR);
    expect(avatarOrDefault('🍕')).toBe(DEFAULT_AVATAR);
  });

  it('names an avatar for a screen reader', () => {
    expect(avatarName('🦋')).toBe('Butterfly');
  });
});
