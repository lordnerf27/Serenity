import { tracks } from '@/data/catalog';

import { LOCK_SCREEN_OPTIONS, lockScreenMetadata } from '../lock-screen';
import { SKIP_SECONDS } from '../player-math';

describe('lockScreenMetadata', () => {
  it('names the track and its theme', () => {
    const track = tracks[0];
    expect(lockScreenMetadata(track)).toEqual({
      title: track.title,
      artist: 'Serenity',
      albumTitle: 'Stress Relief',
    });
  });

  it('leaves the album out rather than inventing one for an unknown theme', () => {
    const orphan = { ...tracks[0], themeSlug: 'no-such-theme' };
    expect(lockScreenMetadata(orphan)).toEqual({
      title: orphan.title,
      artist: 'Serenity',
    });
  });

  it('never offers artwork while there is none to offer (MED-61)', () => {
    expect(lockScreenMetadata(tracks[0]).artworkUrl).toBeUndefined();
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
