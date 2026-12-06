import { findTheme, freeTracks, themes, tracks, tracksInTheme } from '../catalog';

// The slug check on themes.slug and tracks.slug in
// supabase/migrations/20261206120000_themes_and_tracks.sql. Rows that fail it cannot be inserted,
// so the placeholder catalog must not contain any.
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

describe('themes', () => {
  it('have database-valid slugs', () => {
    for (const theme of themes) {
      expect(theme.slug).toMatch(SLUG);
    }
  });

  it('have unique slugs and sort orders', () => {
    expect(new Set(themes.map((t) => t.slug)).size).toBe(themes.length);
    expect(new Set(themes.map((t) => t.sortOrder)).size).toBe(themes.length);
  });

  it('cover all five personas from the onboarding question', () => {
    expect(themes.map((t) => t.persona).sort()).toEqual([
      'anxiety',
      'relax',
      'stress',
      'student',
      'work',
    ]);
  });
});

describe('tracks', () => {
  it('have database-valid slugs, unique within their theme', () => {
    for (const track of tracks) {
      expect(track.slug).toMatch(SLUG);
    }
    const keys = tracks.map((track) => `${track.themeSlug}/${track.slug}`);
    expect(new Set(keys).size).toBe(tracks.length);
  });

  it('belong to a theme that exists', () => {
    for (const track of tracks) {
      expect(findTheme(track.themeSlug)).toBeDefined();
    }
  });

  it('have a positive duration, as the database requires', () => {
    for (const track of tracks) {
      expect(track.durationSeconds).toBeGreaterThan(0);
    }
  });
});

describe('tracksInTheme', () => {
  it('returns a theme’s tracks in sort order', () => {
    const found = tracksInTheme('stress-relief');
    expect(found.length).toBeGreaterThan(0);
    expect(found.map((track) => track.sortOrder)).toEqual(
      [...found.map((track) => track.sortOrder)].sort((a, b) => a - b),
    );
  });

  it('returns nothing for a theme whose scripts are unwritten', () => {
    expect(tracksInTheme('study-mode')).toEqual([]);
  });
});

describe('freeTracks', () => {
  // D22: the shortest track in each theme stays free forever. Guards against a second free track
  // slipping into a theme and giving away more than was decided.
  it('is exactly one track per theme that has any', () => {
    const themesWithTracks = new Set(tracks.map((track) => track.themeSlug));
    const free = freeTracks();
    expect(free).toHaveLength(themesWithTracks.size);
    expect(new Set(free.map((track) => track.themeSlug)).size).toBe(free.length);
  });

  it('is the shortest track in its theme', () => {
    for (const track of freeTracks()) {
      const shortest = Math.min(
        ...tracksInTheme(track.themeSlug).map((other) => other.durationSeconds),
      );
      expect(track.durationSeconds).toBe(shortest);
    }
  });
});
