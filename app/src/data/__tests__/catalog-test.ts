import { testCatalog } from '@/test-support/catalog-fixture';

import {
  findTheme,
  findTrack,
  freeTracks,
  meditationThemes,
  nextInTheme,
  sleepSounds,
  tracksInTheme,
  windDowns,
  WIND_DOWN_MIN_SECONDS,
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
