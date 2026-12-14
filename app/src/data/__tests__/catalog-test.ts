import { testCatalog } from '@/test-support/catalog-fixture';

import {
  findTheme,
  findTrack,
  freeTracks,
  meditationThemes,
  newThisWeek,
  nextInTheme,
  searchTracks,
  sleepSounds,
  sosTrack,
  tracksInTheme,
  windDowns,
  WIND_DOWN_MIN_SECONDS,
  type Catalog,
  type Track,
} from '../catalog';

describe('meditationThemes', () => {
  it('lists the five themes in their order, without the sleep sounds', () => {
    expect(meditationThemes(testCatalog).map((theme) => theme.slug)).toEqual([
      'stress-relief',
      'study-mode',
      'work-mode',
      'anxiety-ease',
      'calm-mind',
    ]);
  });
});

describe('findTheme and findTrack', () => {
  it('find what exists and nothing else', () => {
    expect(findTheme(testCatalog, 'study-mode')?.title).toBe('Study Mode');
    expect(findTheme(testCatalog, 'no-such-theme')).toBeUndefined();
    expect(findTrack(testCatalog, 'study-mode/track-3')?.title).toBe('Track 3');
    expect(findTrack(testCatalog, 'missing')).toBeUndefined();
  });
});

describe('tracksInTheme', () => {
  it('returns a theme’s tracks in sort order', () => {
    const found = tracksInTheme(testCatalog, 'work-mode');
    expect(found.map((track) => track.title)).toEqual(
      Array.from({ length: 10 }, (_, index) => `Track ${index + 1}`),
    );
  });

  it('returns nothing for a theme that does not exist', () => {
    expect(tracksInTheme(testCatalog, 'no-such-theme')).toEqual([]);
  });
});

describe('nextInTheme', () => {
  it('is the following track in the same theme, and nothing after the last', () => {
    const third = findTrack(testCatalog, 'study-mode/track-3');
    const last = findTrack(testCatalog, 'study-mode/track-10');
    if (third === undefined || last === undefined) throw new Error('fixture changed');
    expect(nextInTheme(testCatalog, third)?.id).toBe('study-mode/track-4');
    expect(nextInTheme(testCatalog, last)).toBeUndefined();
  });
});

describe('freeTracks', () => {
  // D22: the shortest track in each theme stays free forever.
  it('is exactly one meditation per theme, the shortest, shortest first', () => {
    const free = freeTracks(testCatalog);
    expect(free).toHaveLength(5);
    expect(new Set(free.map((track) => track.themeSlug)).size).toBe(5);
    for (const track of free) {
      const shortest = Math.min(
        ...tracksInTheme(testCatalog, track.themeSlug).map((other) => other.durationSeconds),
      );
      expect(track.durationSeconds).toBe(shortest);
    }
  });

  it('leaves the free sleep sound to the Sleep tab', () => {
    expect(freeTracks(testCatalog).some((track) => track.kind === 'sleep')).toBe(false);
  });
});

describe('sleepSounds', () => {
  it('is the eight loops, in order', () => {
    const sounds = sleepSounds(testCatalog);
    expect(sounds).toHaveLength(8);
    expect(sounds[0].title).toBe('Sleep sound 1');
    expect(sounds.every((sound) => sound.kind === 'sleep')).toBe(true);
  });
});

describe('windDowns', () => {
  it('is every meditation of fifteen minutes or more, longest first, never a loop', () => {
    const found = windDowns(testCatalog);
    // Each theme has one 15-minute and one 20-minute track.
    expect(found).toHaveLength(10);
    expect(found.every((track) => track.durationSeconds >= WIND_DOWN_MIN_SECONDS)).toBe(true);
    expect(found.every((track) => track.kind === 'meditation')).toBe(true);
    expect(found.slice(0, 5).every((track) => track.durationSeconds === 1200)).toBe(true);
  });

  it('keeps theme order among equal lengths, so the list does not reshuffle', () => {
    expect(
      windDowns(testCatalog)
        .slice(0, 5)
        .map((track) => track.themeSlug),
    ).toEqual(['stress-relief', 'study-mode', 'work-mode', 'anxiety-ease', 'calm-mind']);
  });
});

describe('newThisWeek', () => {
  const now = new Date('2026-12-15T12:00:00.000Z');

  function withDates(dates: Record<string, string | null>): Catalog {
    return {
      ...testCatalog,
      tracks: testCatalog.tracks.map((track) =>
        track.id in dates ? { ...track, publishedAt: dates[track.id] } : track,
      ),
    };
  }

  it('is empty when nothing went live in the last week', () => {
    expect(newThisWeek(testCatalog, now)).toEqual([]);
  });

  it('lists meditations from the last seven days, newest first', () => {
    const catalog = withDates({
      'study-mode/track-4': '2026-12-10T09:00:00.000Z',
      'anxiety-ease/track-2': '2026-12-14T09:00:00.000Z',
      'calm-mind/track-3': '2026-12-08T11:00:00.000Z',
      'sleep-sounds/sleep-sound-2': '2026-12-14T09:00:00.000Z',
    });
    expect(newThisWeek(catalog, now).map((track) => track.id)).toEqual([
      'anxiety-ease/track-2',
      'study-mode/track-4',
    ]);
  });

  it('ignores tracks with no date, as in a catalog cached before dates existed', () => {
    const catalog = withDates({ 'study-mode/track-4': null });
    expect(newThisWeek(catalog, now)).toEqual([]);
    const cached = {
      ...testCatalog,
      tracks: testCatalog.tracks.map((track) => ({ ...track, publishedAt: undefined })),
    } as unknown as Catalog;
    expect(newThisWeek(cached, now)).toEqual([]);
  });
});

describe('sosTrack', () => {
  it('picks the shortest free meditation for most people', () => {
    expect(sosTrack(testCatalog, 'work')?.id).toBe('stress-relief/track-1');
    expect(sosTrack(testCatalog, null)?.id).toBe('stress-relief/track-1');
  });

  it('picks from the anxiety theme for someone who came for anxiety', () => {
    expect(sosTrack(testCatalog, 'anxiety')?.id).toBe('anxiety-ease/track-1');
  });

  it('prefers a free track to a shorter premium one', () => {
    const catalog: Catalog = {
      ...testCatalog,
      tracks: testCatalog.tracks.map((track) =>
        track.id === 'work-mode/track-2' ? { ...track, durationSeconds: 60 } : track,
      ),
    };
    expect(sosTrack(catalog, null)?.id).toBe('stress-relief/track-1');
  });

  it('is undefined when nothing is short enough', () => {
    const catalog: Catalog = {
      ...testCatalog,
      tracks: testCatalog.tracks.map((track) => ({ ...track, durationSeconds: 900 })),
    };
    expect(sosTrack(catalog, 'anxiety')).toBeUndefined();
  });
});

describe('searchTracks', () => {
  const ids = (tracks: Track[]) => tracks.map((track) => track.id);

  it('finds nothing for an empty query', () => {
    expect(searchTracks(testCatalog, '   ')).toEqual([]);
  });

  it('matches titles regardless of case and accents', () => {
    const catalog: Catalog = {
      ...testCatalog,
      tracks: testCatalog.tracks.map((track) =>
        track.id === 'sleep-sounds/sleep-sound-3' ? { ...track, title: 'Café at night' } : track,
      ),
    };
    expect(ids(searchTracks(catalog, 'CAFE'))).toEqual(['sleep-sounds/sleep-sound-3']);
  });

  it("finds a theme's tracks by the theme name, and every word must match", () => {
    expect(searchTracks(testCatalog, 'anxiety')).toHaveLength(10);
    expect(ids(searchTracks(testCatalog, 'anxiety track 10'))).toEqual(['anxiety-ease/track-10']);
  });

  it('ranks titles that start with the query first, then titles containing it', () => {
    const catalog: Catalog = {
      ...testCatalog,
      tracks: testCatalog.tracks.map((track) => {
        if (track.id === 'study-mode/track-2') return { ...track, title: 'Deep calm' };
        if (track.id === 'work-mode/track-3') return { ...track, title: 'Calm focus' };
        if (track.id === 'stress-relief/track-4') {
          return { ...track, description: 'A calm walk.' };
        }
        return track;
      }),
    };
    expect(ids(searchTracks(catalog, 'calm')).slice(0, 3)).toEqual([
      'work-mode/track-3',
      'study-mode/track-2',
      'stress-relief/track-4',
    ]);
  });
});
