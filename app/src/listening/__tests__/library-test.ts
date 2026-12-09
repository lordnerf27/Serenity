import { testCatalog } from '@/test-support/catalog-fixture';
import { aPlay } from '@/test-support/play-fixture';

import { continueListening, favouriteTracks, history } from '../library';

describe('continueListening', () => {
  it('lists unfinished tracks, most recent first, once each, at their resume position', () => {
    const plays = [
      aPlay({
        id: '1',
        trackId: 'study-mode/track-6',
        updatedAt: '2026-12-08T10:00:00Z',
        lastPositionSeconds: 100,
      }),
      aPlay({
        id: '2',
        trackId: 'work-mode/track-6',
        updatedAt: '2026-12-09T10:00:00Z',
        lastPositionSeconds: 200,
      }),
      aPlay({
        id: '3',
        trackId: 'study-mode/track-6',
        updatedAt: '2026-12-07T10:00:00Z',
        lastPositionSeconds: 50,
      }),
    ];
    expect(
      continueListening(plays, testCatalog).map((r) => [r.track.id, r.positionSeconds]),
    ).toEqual([
      ['work-mode/track-6', 200],
      ['study-mode/track-6', 100],
    ]);
  });

  it('leaves out finished tracks and sleep loops', () => {
    const plays = [
      aPlay({
        id: '1',
        trackId: 'study-mode/track-6',
        lastPositionSeconds: 100,
        completedAt: '2026-12-09T10:00:00Z',
      }),
      aPlay({ id: '2', trackId: 'sleep-sounds/sleep-sound-1', lastPositionSeconds: 100 }),
    ];
    expect(continueListening(plays, testCatalog)).toEqual([]);
  });
});

describe('history', () => {
  it('lists listens newest first and skips ones whose track has gone', () => {
    const entries = history(
      [
        aPlay({ id: 'old', trackId: 'study-mode/track-1', startedAt: '2026-12-01T10:00:00Z' }),
        aPlay({ id: 'new', trackId: 'work-mode/track-1', startedAt: '2026-12-09T10:00:00Z' }),
        aPlay({ id: 'gone', trackId: 'unpublished', startedAt: '2026-12-05T10:00:00Z' }),
      ],
      testCatalog,
    );
    expect(entries.map((entry) => entry.play.id)).toEqual(['new', 'old']);
  });
});

describe('favouriteTracks', () => {
  it('keeps the given order and skips tracks no longer in the catalog', () => {
    expect(
      favouriteTracks(['work-mode/track-2', 'missing', 'study-mode/track-1'], testCatalog).map(
        (track) => track.id,
      ),
    ).toEqual(['work-mode/track-2', 'study-mode/track-1']);
  });
});
