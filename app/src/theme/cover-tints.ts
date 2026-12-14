import colors from './colors';

/**
 * Each meditation theme's tint (docs/design/README.md §3, cover art per theme): the background of
 * its placeholder cover and of the player's night scene. Anything else — the sleep sounds, a theme
 * added later — falls back to the raised surface.
 */
const TINTS: Record<string, string> = {
  'stress-relief': '#1e2b40',
  'study-mode': '#352a1c',
  'work-mode': '#2b2440',
  'anxiety-ease': '#1c3330',
  'calm-mind': '#3a2a24',
};

export function coverTint(themeSlug: string): string {
  return TINTS[themeSlug] ?? colors.bg.overlay;
}
