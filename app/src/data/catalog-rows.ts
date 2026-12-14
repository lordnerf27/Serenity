import type { Catalog, Persona, Theme, ThemeKind, Track } from './catalog';

/**
 * The `themes` and `tracks` rows as the database returns them, and their translation into the
 * catalog the screens use. Pure — no storage, no network — so it is tested directly; the loading
 * and caching around it live in `catalog-source.ts`.
 *
 * Rows are checked as they are mapped rather than trusted: a value the app does not understand (a
 * new `kind`, say, added to the database before the app knows it) drops that row instead of
 * crashing a screen. A track whose theme did not arrive is dropped for the same reason.
 */

/** The columns the app reads, exactly as the tables name them. */
export type ThemeRow = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  persona: string | null;
  kind: string;
  sort_order: number;
};

export type TrackRow = {
  id: string;
  theme_id: string;
  slug: string;
  title: string;
  description: string | null;
  duration_seconds: number;
  premium: boolean;
  sort_order: number;
  published_at: string | null;
};

export const THEME_COLUMNS = 'id, slug, title, subtitle, persona, kind, sort_order';
export const TRACK_COLUMNS =
  'id, theme_id, slug, title, description, duration_seconds, premium, sort_order, published_at';

const PERSONAS: readonly Persona[] = ['student', 'work', 'anxiety', 'stress', 'relax'];
const KINDS: readonly ThemeKind[] = ['meditation', 'sleep'];

function asPersona(value: string | null): Persona | null | undefined {
  if (value === null) return null;
  return PERSONAS.find((persona) => persona === value);
}

function asKind(value: string): ThemeKind | undefined {
  return KINDS.find((kind) => kind === value);
}

/** Turns table rows into the catalog the screens use. Pure, so it is tested without a database. */
export function catalogFromRows(themeRows: ThemeRow[], trackRows: TrackRow[]): Catalog {
  const themes: Theme[] = [];
  for (const row of themeRows) {
    const persona = asPersona(row.persona);
    const kind = asKind(row.kind);
    if (persona === undefined || kind === undefined) continue;
    themes.push({
      id: row.id,
      slug: row.slug,
      title: row.title,
      subtitle: row.subtitle,
      persona,
      kind,
      sortOrder: row.sort_order,
    });
  }

  const themesById = new Map(themes.map((theme) => [theme.id, theme]));
  const tracks: Track[] = [];
  for (const row of trackRows) {
    const theme = themesById.get(row.theme_id);
    if (theme === undefined || !(row.duration_seconds > 0)) continue;
    tracks.push({
      id: row.id,
      themeSlug: theme.slug,
      kind: theme.kind,
      slug: row.slug,
      title: row.title,
      description: row.description,
      durationSeconds: row.duration_seconds,
      premium: row.premium,
      sortOrder: row.sort_order,
      publishedAt: row.published_at,
      // `audio_key` is deliberately not read yet: turning a key into something playable needs the
      // signed URLs of MED-29, and every key is null today anyway (D35).
      audioUrl: null,
    });
  }

  return { themes, tracks };
}

/** Accepts only something with the catalog's outline; anything else reads as "no copy". */
export function parseCatalog(raw: string): Catalog | null {
  try {
    const value: unknown = JSON.parse(raw);
    if (
      typeof value === 'object' &&
      value !== null &&
      'themes' in value &&
      'tracks' in value &&
      Array.isArray(value.themes) &&
      Array.isArray(value.tracks)
    ) {
      return value as Catalog;
    }
    return null;
  } catch {
    return null;
  }
}
