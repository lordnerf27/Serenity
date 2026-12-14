/**
 * The meditation catalog: what it is made of, and the questions screens ask of it.
 *
 * The rows come from the `themes` and `tracks` tables (see `catalog-source.ts`, which loads them,
 * and `catalog-context.tsx`, which holds them for the app). Every function here takes the catalog
 * as an argument rather than reaching for a global, so it is all plain data in, plain data out —
 * and testable without a database.
 *
 * Today the tables hold placeholders (D35): five meditation themes with "Track 1" to "Track 10",
 * and eight "Sleep sound" loops, none of them recorded yet. Nothing in this module knows that;
 * when the real tracks replace the placeholders, these functions do not change.
 */

/** Onboarding answer a theme is recommended for (MED-34). Mirrors `themes.persona`. */
export type Persona = 'student' | 'work' | 'anxiety' | 'stress' | 'relax';

/**
 * Mirrors `themes.kind`. Meditation themes are what Explore lists; the sleep theme holds the loops
 * the Sleep tab plays (design §2).
 */
export type ThemeKind = 'meditation' | 'sleep';

export type Theme = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  /** Null for the sleep sounds, which no onboarding answer leads to. */
  persona: Persona | null;
  kind: ThemeKind;
  sortOrder: number;
};

export type Track = {
  id: string;
  themeSlug: string;
  /** The theme's kind, carried on the track so the player knows a sleep sound should loop. */
  kind: ThemeKind;
  slug: string;
  title: string;
  description: string | null;
  durationSeconds: number;
  /** False only for the free-forever track in each theme (D22). */
  premium: boolean;
  sortOrder: number;
  /** When the track went live (ISO 8601), stamped by the database; drives "New this week". */
  publishedAt: string | null;
  /**
   * The finished recording. Null until the track is recorded and its file can be streamed
   * (MED-29), which is every track today — see `src/player/audio-source.ts` for what the player
   * does meanwhile.
   */
  audioUrl: string | null;
};

export type Catalog = {
  themes: Theme[];
  tracks: Track[];
};

export const EMPTY_CATALOG: Catalog = { themes: [], tracks: [] };

/** Tracks at least this long are offered on the Sleep tab as "Longer wind-downs" (design §2). */
export const WIND_DOWN_MIN_SECONDS = 15 * 60;

const bySortOrder = (a: { sortOrder: number }, b: { sortOrder: number }) =>
  a.sortOrder - b.sortOrder;

export function findTheme(catalog: Catalog, slug: string): Theme | undefined {
  return catalog.themes.find((theme) => theme.slug === slug);
}

export function findTrack(catalog: Catalog, id: string): Track | undefined {
  return catalog.tracks.find((track) => track.id === id);
}

/** The themes Explore shows, in their order. */
export function meditationThemes(catalog: Catalog): Theme[] {
  return catalog.themes.filter((theme) => theme.kind === 'meditation').sort(bySortOrder);
}

/** Every meditation track — what the length filter and stats work over. Not the sleep loops. */
export function meditationTracks(catalog: Catalog): Track[] {
  return catalog.tracks.filter((track) => track.kind === 'meditation');
}

export function tracksInTheme(catalog: Catalog, themeSlug: string): Track[] {
  return catalog.tracks.filter((track) => track.themeSlug === themeSlug).sort(bySortOrder);
}

/**
 * The track after this one in its theme, or undefined for the last — the completion screen's
 * "Next track" (design §2). Within the theme rather than across themes: someone working through
 * Anxiety Ease wants the next Anxiety Ease track, not the first of Study Mode.
 */
export function nextInTheme(catalog: Catalog, track: Track): Track | undefined {
  const tracks = tracksInTheme(catalog, track.themeSlug);
  const index = tracks.findIndex((other) => other.id === track.id);
  return index === -1 ? undefined : tracks[index + 1];
}

/**
 * The free-forever meditation tracks, shortest first — what Home offers before anyone subscribes
 * (D22). The free sleep sound is left out: Home is for meditations, and it has its own tab.
 */
export function freeTracks(catalog: Catalog): Track[] {
  return meditationTracks(catalog)
    .filter((track) => !track.premium)
    .sort((a, b) => a.durationSeconds - b.durationSeconds);
}

/** The looping sleep sounds, in their order. */
export function sleepSounds(catalog: Catalog): Track[] {
  return catalog.tracks.filter((track) => track.kind === 'sleep').sort(bySortOrder);
}

/**
 * Meditations long enough to fall asleep to, longest first, across every theme. Ties keep the
 * catalog's theme and track order, so the list does not reshuffle between visits.
 */
export function windDowns(catalog: Catalog): Track[] {
  const themeOrder = new Map(catalog.themes.map((theme) => [theme.slug, theme.sortOrder]));
  return meditationTracks(catalog)
    .filter((track) => track.durationSeconds >= WIND_DOWN_MIN_SECONDS)
    .sort(
      (a, b) =>
        b.durationSeconds - a.durationSeconds ||
        (themeOrder.get(a.themeSlug) ?? 0) - (themeOrder.get(b.themeSlug) ?? 0) ||
        a.sortOrder - b.sortOrder,
    );
}

/** How far back "New this week" looks. */
export const NEW_FOR_DAYS = 7;

/**
 * Meditations that went live in the last week, newest first — Home's "New this week" (design §2).
 * Empty most weeks, and then Home leaves the row out rather than showing an empty one.
 */
export function newThisWeek(catalog: Catalog, now: Date): Track[] {
  const since = now.getTime() - NEW_FOR_DAYS * 24 * 60 * 60 * 1000;
  // A catalog cached by an older version of the app has no dates; Date.parse makes those NaN,
  // which no comparison lets through.
  const published = (track: Track) => Date.parse(track.publishedAt ?? '');
  return meditationTracks(catalog)
    .filter((track) => published(track) >= since && published(track) <= now.getTime())
    .sort((a, b) => published(b) - published(a) || a.sortOrder - b.sortOrder);
}

/** The longest a track can be and still be an SOS: help in a hurry, not a session. */
export const SOS_MAX_SECONDS = 5 * 60;

/**
 * The track behind Home's SOS button (design §2): the quickest help on offer. For someone who
 * came for anxiety it comes from the anxiety theme if that has one short enough; otherwise from
 * any theme. Free before premium, so it never stops at a paywall when someone needs it most;
 * then shortest; then catalog order. Undefined if nothing is short enough, and Home hides the
 * button.
 */
export function sosTrack(catalog: Catalog, persona: Persona | null): Track | undefined {
  const short = meditationTracks(catalog).filter(
    (track) => track.durationSeconds <= SOS_MAX_SECONDS,
  );
  const anxietyTheme = catalog.themes.find((theme) => theme.persona === 'anxiety');
  const fromAnxiety =
    persona === 'anxiety' && anxietyTheme !== undefined
      ? short.filter((track) => track.themeSlug === anxietyTheme.slug)
      : [];
  const candidates = fromAnxiety.length > 0 ? fromAnxiety : short;
  const themeOrder = new Map(catalog.themes.map((theme) => [theme.slug, theme.sortOrder]));
  return [...candidates].sort(
    (a, b) =>
      Number(a.premium) - Number(b.premium) ||
      a.durationSeconds - b.durationSeconds ||
      (themeOrder.get(a.themeSlug) ?? 0) - (themeOrder.get(b.themeSlug) ?? 0) ||
      a.sortOrder - b.sortOrder,
  )[0];
}

/** Lower case without accents, so "cafe" finds "Café" and "CALM" finds "calm". */
function searchable(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/**
 * Every track that matches what was typed, best match first: titles that start with it, then
 * titles containing it, then tracks whose theme or description mentions it. Each word typed must
 * appear somewhere, so "calm 10" narrows rather than widens. Sleep sounds included: someone
 * typing "rain" wants the rain.
 */
export function searchTracks(catalog: Catalog, query: string): Track[] {
  const words = searchable(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const phrase = words.join(' ');
  const themeTitles = new Map(catalog.themes.map((theme) => [theme.slug, theme.title]));
  const themeOrder = new Map(catalog.themes.map((theme) => [theme.slug, theme.sortOrder]));

  const ranked: { track: Track; rank: number }[] = [];
  for (const track of catalog.tracks) {
    const title = searchable(track.title);
    const everything = [
      title,
      searchable(themeTitles.get(track.themeSlug) ?? ''),
      searchable(track.description ?? ''),
    ].join(' ');
    if (!words.every((word) => everything.includes(word))) continue;
    const rank = title.startsWith(phrase) ? 0 : title.includes(phrase) ? 1 : 2;
    ranked.push({ track, rank });
  }

  return ranked
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        (themeOrder.get(a.track.themeSlug) ?? 0) - (themeOrder.get(b.track.themeSlug) ?? 0) ||
        a.track.sortOrder - b.track.sortOrder,
    )
    .map(({ track }) => track);
}
