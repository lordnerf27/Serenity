import { findTheme } from '@/data/catalog';
import { testCatalog } from '@/test-support/catalog-fixture';

import { LOCK_SCREEN_OPTIONS, lockScreenMetadata } from '../lock-screen';
import { SKIP_SECONDS } from '../player-math';

describe('lockScreenMetadata', () => {
  it('names the track and its theme', () => {
    const track = testCatalog.tracks[0];
    expect(lockScreenMetadata(track, findTheme(testCatalog, track.themeSlug))).toEqual({
      title: track.title,
      artist: 'Serenity',
      albumTitle: 'Stress Relief',
    });
  });

  it('leaves the album out rather than inventing one for an unknown theme', () => {
    const track = testCatalog.tracks[0];
    expect(lockScreenMetadata(track, undefined)).toEqual({
      title: track.title,
      artist: 'Serenity',
    });
  });

  it('never offers artwork while there is none to offer (MED-61)', () => {
    expect(lockScreenMetadata(testCatalog.tracks[0], undefined).artworkUrl).toBeUndefined();
  });
});

describe('LOCK_SCREEN_OPTIONS', () => {
  it('skips by the same amount as the buttons in the app', () => {
    expect(LOCK_SCREEN_OPTIONS.seekForwardIntervalSeconds).toBe(SKIP_SECONDS);
    expect(LOCK_SCREEN_OPTIONS.seekBackwardIntervalSeconds).toBe(SKIP_SECONDS);
  });

  it('offers no next or previous, because there is no queue', () => {
    expect(LOCK_SCREEN_OPTIONS.showNextTrack).toBe(false);
    expect(LOCK_SCREEN_OPTIONS.showPreviousTrack).toBe(false);
  });
});
