import { catalogFromRows, parseCatalog, type ThemeRow, type TrackRow } from '../catalog-rows';

const theme: ThemeRow = {
  id: 't1',
  slug: 'stress-relief',
  title: 'Stress Relief',
  subtitle: 'Let the pressure out.',
  persona: 'stress',
  kind: 'meditation',
  sort_order: 1,
};

const track: TrackRow = {
  id: 'k1',
  theme_id: 't1',
  slug: 'track-1',
  title: 'Track 1',
  description: null,
  duration_seconds: 180,
  premium: false,
  sort_order: 1,
  published_at: '2026-12-09T10:00:00.000Z',
};

describe('catalogFromRows', () => {
  it('maps the columns the screens use, carrying the theme onto each track', () => {
    const catalog = catalogFromRows([theme], [track]);
    expect(catalog.themes).toEqual([
      {
        id: 't1',
        slug: 'stress-relief',
        title: 'Stress Relief',
        subtitle: 'Let the pressure out.',
        persona: 'stress',
        kind: 'meditation',
        sortOrder: 1,
      },
    ]);
    expect(catalog.tracks).toEqual([
      {
        id: 'k1',
        themeSlug: 'stress-relief',
        kind: 'meditation',
        slug: 'track-1',
        title: 'Track 1',
        description: null,
        durationSeconds: 180,
        premium: false,
        sortOrder: 1,
        publishedAt: '2026-12-09T10:00:00.000Z',
        audioUrl: null,
      },
    ]);
  });

  it('drops a theme with a value the app does not understand, and its tracks with it', () => {
    const odd = { ...theme, kind: 'podcast' };
    expect(catalogFromRows([odd], [track])).toEqual({ themes: [], tracks: [] });
    const unknownPersona = { ...theme, persona: 'astronaut' };
    expect(catalogFromRows([unknownPersona], [track]).themes).toEqual([]);
  });

  it('keeps a theme with no persona, as the sleep sounds have', () => {
    const sleep = { ...theme, id: 't2', slug: 'sleep-sounds', persona: null, kind: 'sleep' };
    expect(catalogFromRows([sleep], []).themes[0].persona).toBeNull();
  });

  it('drops a track whose theme did not arrive, or that has no length', () => {
    expect(catalogFromRows([theme], [{ ...track, theme_id: 'gone' }]).tracks).toEqual([]);
    expect(catalogFromRows([theme], [{ ...track, duration_seconds: 0 }]).tracks).toEqual([]);
  });
});

describe('parseCatalog', () => {
  it('reads back what was stored', () => {
    const catalog = catalogFromRows([theme], [track]);
    expect(parseCatalog(JSON.stringify(catalog))).toEqual(catalog);
  });

  it('treats anything else as no copy', () => {
    expect(parseCatalog('not json')).toBeNull();
    expect(parseCatalog('null')).toBeNull();
    expect(parseCatalog('{"themes": []}')).toBeNull();
  });
});
