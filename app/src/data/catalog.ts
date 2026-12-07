/**
 * The meditation catalog.
 *
 * These are placeholder rows, not a placeholder shape: the types mirror the columns of the
 * `themes` and `tracks` tables in supabase/migrations/20261206120000_themes_and_tracks.sql, so
 * swapping this module for Supabase queries is a field-for-field mapping. The migrations are
 * written but not yet applied (MED-21 baseline, D18), so the screens read from here meanwhile.
 *
 * Only Stress Relief has tracks, because only its scripts are written (MED-53). The other four
 * themes get theirs with MED-54 to MED-57. Themes with no tracks render an empty state rather
 * than a track count the catalog cannot back up.
 *
 * `premium: false` marks a theme's free-forever track — the shortest one (D22). There will be five
 * once every theme has tracks; today only Stress Relief does.
 */

/** Onboarding answer a theme is recommended for (MED-34). Mirrors `themes.persona`. */
export type Persona = 'student' | 'work' | 'anxiety' | 'stress' | 'relax';

export type Theme = {
  slug: string;
  title: string;
  subtitle: string;
  persona: Persona;
  sortOrder: number;
};

export type Track = {
  themeSlug: string;
  slug: string;
  title: string;
  description: string;
  durationSeconds: number;
  /** False only for the free-forever track in each theme (D22). */
  premium: boolean;
  sortOrder: number;
  /**
   * The finished recording. Null until the track is produced and uploaded (MED-29), which is
   * every track today — see `src/player/audio-source.ts` for what the player does meanwhile.
   */
  audioUrl: string | null;
};

export const themes: Theme[] = [
  {
    slug: 'stress-relief',
    title: 'Stress Relief',
    subtitle: 'Let the pressure out at the end of a long day.',
    persona: 'stress',
    sortOrder: 1,
  },
  {
    slug: 'study-mode',
    title: 'Study Mode',
    subtitle: 'Settle in before a long session.',
    persona: 'student',
    sortOrder: 2,
  },
  {
    slug: 'work-mode',
    title: 'Work Mode',
    subtitle: 'Start, switch off, and get through the middle.',
    persona: 'work',
    sortOrder: 3,
  },
  {
    slug: 'anxiety-ease',
    title: 'Anxiety Ease',
    subtitle: 'For racing hearts and busy heads.',
    persona: 'anxiety',
    sortOrder: 4,
  },
  {
    slug: 'calm-mind',
    title: 'Calm Mind & Weekend Reset',
    subtitle: 'Slow mornings and quiet evenings.',
    persona: 'relax',
    sortOrder: 5,
  },
];

const stressRelief: Omit<Track, 'themeSlug' | 'audioUrl'>[] = [
  {
    slug: 'two-minute-exhale',
    title: 'Two-Minute Exhale',
    description: 'A quick reset. Long, slow out-breaths to let the pressure out.',
    durationSeconds: 180,
    premium: false,
    sortOrder: 1,
  },
  {
    slug: 'drop-the-shoulders',
    title: 'Drop the Shoulders',
    description: 'Five minutes to find where stress is hiding in your neck, jaw and shoulders.',
    durationSeconds: 300,
    premium: true,
    sortOrder: 2,
  },
  {
    slug: 'box-breathing-beat',
    title: 'Box Breathing Beat',
    description: 'Breathe in four steady sides of a box, in time with a slow lo-fi beat.',
    durationSeconds: 300,
    premium: true,
    sortOrder: 3,
  },
  {
    slug: 'soft-landing',
    title: 'Soft Landing',
    description: 'Coming down after a hectic stretch. Seven minutes to land gently in your body.',
    durationSeconds: 420,
    premium: true,
    sortOrder: 4,
  },
  {
    slug: 'rainy-window-reset',
    title: 'Rainy Window Reset',
    description: 'Watch an imagined rain shower wash the day off the glass. Eight minutes.',
    durationSeconds: 480,
    premium: true,
    sortOrder: 5,
  },
  {
    slug: 'body-scan-release',
    title: 'Body Scan Release',
    description: 'A slow scan from head to toe, softening whatever you find along the way.',
    durationSeconds: 600,
    premium: true,
    sortOrder: 6,
  },
  {
    slug: 'let-it-be-heavy',
    title: 'Let It Be Heavy',
    description: 'For days that feel like too much. Ten minutes of letting things be as they are.',
    durationSeconds: 600,
    premium: true,
    sortOrder: 7,
  },
  {
    slug: 'untangle-the-day',
    title: 'Untangle the Day',
    description: 'Twelve minutes to sort through a busy head and set down what can wait.',
    durationSeconds: 720,
    premium: true,
    sortOrder: 8,
  },
  {
    slug: 'slow-tape',
    title: 'Slow Tape',
    description: 'Like a cassette winding down, fifteen minutes of slowing everything a little.',
    durationSeconds: 900,
    premium: true,
    sortOrder: 9,
  },
  {
    slug: 'deep-unwind',
    title: 'Deep Unwind',
    description: 'Twenty minutes to unwind fully at the end of the day. Fine to fall asleep.',
    durationSeconds: 1200,
    premium: true,
    sortOrder: 10,
  },
];

export const tracks: Track[] = stressRelief.map((track) => ({
  ...track,
  themeSlug: 'stress-relief',
  // Set together, not per track, because not one of them has been recorded yet. Once they are,
  // the URLs come from the `tracks` table rather than from here.
  audioUrl: null,
}));

export function findTheme(slug: string): Theme | undefined {
  return themes.find((theme) => theme.slug === slug);
}

export function tracksInTheme(themeSlug: string): Track[] {
  return tracks
    .filter((track) => track.themeSlug === themeSlug)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

/** The free-forever tracks, shortest first — what Home offers before anyone subscribes (D22). */
export function freeTracks(): Track[] {
  return tracks
    .filter((track) => !track.premium)
    .sort((a, b) => a.durationSeconds - b.durationSeconds);
}
