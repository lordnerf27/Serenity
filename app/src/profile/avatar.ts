/**
 * The avatar is one emoji from a fixed set (`profiles.avatar_emoji`), the same sixteen the legacy
 * web app offered, so an avatar picked there still shows here. The column defaults to 🌿.
 *
 * A fixed set rather than any emoji: every one of these is known to render on both platforms, and
 * each has a name for a screen reader to say, which an arbitrary emoji would not.
 */

export type AvatarOption = { emoji: string; name: string };

export const AVATARS: readonly AvatarOption[] = [
  { emoji: '🌿', name: 'Herb' },
  { emoji: '🌊', name: 'Wave' },
  { emoji: '🌸', name: 'Blossom' },
  { emoji: '🍃', name: 'Leaves' },
  { emoji: '☀️', name: 'Sun' },
  { emoji: '🌙', name: 'Moon' },
  { emoji: '🦋', name: 'Butterfly' },
  { emoji: '🐚', name: 'Shell' },
  { emoji: '🌻', name: 'Sunflower' },
  { emoji: '✨', name: 'Sparkles' },
  { emoji: '🕊️', name: 'Dove' },
  { emoji: '🌈', name: 'Rainbow' },
  { emoji: '💎', name: 'Gem' },
  { emoji: '🎯', name: 'Target' },
  { emoji: '🔥', name: 'Flame' },
  { emoji: '🌺', name: 'Hibiscus' },
];

export const DEFAULT_AVATAR = '🌿';

/** The stored value if it is one of the set, otherwise the default — never an unknown string. */
export function avatarOrDefault(value: string | null | undefined): string {
  return AVATARS.some((option) => option.emoji === value) ? (value as string) : DEFAULT_AVATAR;
}

/** What a screen reader says for an avatar. */
export function avatarName(emoji: string): string {
  return AVATARS.find((option) => option.emoji === emoji)?.name ?? 'Avatar';
}
