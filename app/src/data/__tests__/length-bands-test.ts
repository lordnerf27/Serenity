import { testCatalog } from '@/test-support/catalog-fixture';

import { meditationTracks } from '../catalog';
import { bandOfSeconds, LENGTH_BANDS, tracksInBand } from '../length-bands';

describe('bandOfSeconds', () => {
  it('puts each length where the labels say', () => {
    expect(bandOfSeconds(180).id).toBe('short');
    expect(bandOfSeconds(300).id).toBe('short');
    expect(bandOfSeconds(360).id).toBe('medium');
    expect(bandOfSeconds(600).id).toBe('medium');
    expect(bandOfSeconds(660).id).toBe('long');
    expect(bandOfSeconds(1200).id).toBe('long');
  });

  it('rounds to the nearest minute, as the length beside the track does', () => {
    // 5 min 20 s rounds to 5; 5 min 40 s rounds to 6 and crosses into the next band.
    expect(bandOfSeconds(320).id).toBe('short');
    expect(bandOfSeconds(340).id).toBe('medium');
  });

  it('has a band for every length, including silly ones', () => {
    for (const seconds of [0, 1, 59, 10_000, -5, Number.MAX_SAFE_INTEGER]) {
      expect(LENGTH_BANDS).toContain(bandOfSeconds(seconds));
    }
  });
});

describe('tracksInBand', () => {
  it('finds tracks shortest first', () => {
    const lengths = tracksInBand(testCatalog, 'medium').map((track) => track.durationSeconds);
    expect(lengths).toEqual([...lengths].sort((a, b) => a - b));
    expect(lengths.length).toBeGreaterThan(0);
  });

  it('accounts for every meditation exactly once across the three bands', () => {
    const meditations = meditationTracks(testCatalog);
    const found = LENGTH_BANDS.flatMap((band) => tracksInBand(testCatalog, band.id));
    expect(found).toHaveLength(meditations.length);
    expect(new Set(found.map((track) => track.id)).size).toBe(meditations.length);
  });

  it('never offers a sleep loop, whose length is not a listening time', () => {
    const found = LENGTH_BANDS.flatMap((band) => tracksInBand(testCatalog, band.id));
    expect(found.some((track) => track.kind === 'sleep')).toBe(false);
  });

  it('returns tracks that really are that length', () => {
    for (const band of LENGTH_BANDS) {
      for (const track of tracksInBand(testCatalog, band.id)) {
        expect(bandOfSeconds(track.durationSeconds).id).toBe(band.id);
      }
    }
  });
});
