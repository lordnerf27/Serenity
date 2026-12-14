import type { Catalog } from '@/data/catalog';
import { catalogFromRows, type ThemeRow, type TrackRow } from '@/data/catalog-rows';

/**
 * A catalog for tests, shaped exactly like what `supabase/scripts/seed-placeholder-catalog.sql`
 * puts in the database (D35): five meditation themes with ten tracks each, lasting 3 to 20
 * minutes with the first one free, and a sleep theme with eight ten-minute loops. Built through
 * `catalogFromRows`, the same mapping the app uses, so tests exercise it too.
 */

/** Every fixture track went live here; tests that need a newer one add it themselves. */
export const FIXTURE_PUBLISHED_AT = '2026-12-01T12:00:00.000Z';

const MEDITATION_MINUTES = [3, 5, 5, 7, 8, 10, 10, 12, 15, 20];

const THEMES: ThemeRow[] = [
  ['stress-relief', 'Stress Relief', 'stress'],
  ['study-mode', 'Study Mode', 'student'],
  ['work-mode', 'Work Mode', 'work'],
  ['anxiety-ease', 'Anxiety Ease', 'anxiety'],
  ['calm-mind', 'Calm Mind & Weekend Reset', 'relax'],
].map(([slug, title, persona], index) => ({
  id: `theme-${slug}`,
  slug,
  title,
  subtitle: null,
  persona,
  kind: 'meditation',
  sort_order: index + 1,
}));

const SLEEP_THEME: ThemeRow = {
  id: 'theme-sleep-sounds',
  slug: 'sleep-sounds',
  title: 'Sleep sounds',
  subtitle: null,
  persona: null,
  kind: 'sleep',
  sort_order: 6,
};

function meditationRows(theme: ThemeRow): TrackRow[] {
  return MEDITATION_MINUTES.map((minutes, index) => ({
    id: `${theme.slug}/track-${index + 1}`,
    theme_id: theme.id,
    slug: `track-${index + 1}`,
    title: `Track ${index + 1}`,
    description: null,
    duration_seconds: minutes * 60,
    premium: index !== 0,
    sort_order: index + 1,
    published_at: FIXTURE_PUBLISHED_AT,
  }));
}

const SLEEP_ROWS: TrackRow[] = Array.from({ length: 8 }, (_, index) => ({
  id: `sleep-sounds/sleep-sound-${index + 1}`,
  theme_id: SLEEP_THEME.id,
  slug: `sleep-sound-${index + 1}`,
  title: `Sleep sound ${index + 1}`,
  description: null,
  duration_seconds: 600,
  premium: index !== 0,
  sort_order: index + 1,
  published_at: FIXTURE_PUBLISHED_AT,
}));

export const testCatalog: Catalog = catalogFromRows(
  [...THEMES, SLEEP_THEME],
  [...THEMES.flatMap(meditationRows), ...SLEEP_ROWS],
);
