import { aPlay } from '@/test-support/play-fixture';

import {
  isFinishedAt,
  latestPlayByTrack,
  listenedBetween,
  newestFirst,
  progressByTrack,
  resumePosition,
  withPlay,
} from '../plays';

describe('isFinishedAt', () => {
  it('counts the closing fade as finished', () => {
    expect(isFinishedAt(590, 600)).toBe(true);
    expect(isFinishedAt(585, 600)).toBe(true);
    expect(isFinishedAt(584, 600)).toBe(false);
  });

  it('never finishes a track whose length is not known yet', () => {
    expect(isFinishedAt(0, 0)).toBe(false);
    expect(isFinishedAt(10, Number.NaN)).toBe(false);
  });
});

describe('listenedBetween', () => {
  it('counts ordinary forward progress', () => {
    expect(listenedBetween(10, 10.5)).toBe(0.5);
  });

  it('does not count a skip forward, a skip back, or standing still', () => {
    expect(listenedBetween(10, 25)).toBe(0);
    expect(listenedBetween(25, 10)).toBe(0);
    expect(listenedBetween(10, 10)).toBe(0);
  });
});

describe('resumePosition', () => {
  it('resumes an unfinished listen where it stopped', () => {
    expect(resumePosition(aPlay({ lastPositionSeconds: 240 }), 600)).toBe(240);
  });

  it('starts again when there is nothing worth resuming', () => {
    expect(resumePosition(undefined, 600)).toBe(0);
    expect(resumePosition(aPlay({ lastPositionSeconds: 10 }), 600)).toBe(0);
    expect(resumePosition(aPlay({ lastPositionSeconds: 590 }), 600)).toBe(0);
    expect(
      resumePosition(aPlay({ lastPositionSeconds: 240, completedAt: '2026-12-09T10:10:00Z' }), 600),
    ).toBe(0);
  });
});

describe('latestPlayByTrack', () => {
  it('keeps the most recently updated listen of each track and skips legacy ones', () => {
    const older = aPlay({ id: 'old', updatedAt: '2026-12-08T10:00:00Z' });
    const newer = aPlay({ id: 'new', updatedAt: '2026-12-09T10:00:00Z' });
    const legacy = aPlay({ id: 'legacy', trackId: null });
    const latest = latestPlayByTrack([newer, older, legacy]);
    expect(latest.get('a')?.id).toBe('new');
    expect(latest.size).toBe(1);
  });
});

describe('progressByTrack', () => {
  it('marks a track finished if any listen finished it, even if started again since', () => {
    const progress = progressByTrack([
      aPlay({ id: '2', lastPositionSeconds: 30 }),
      aPlay({ id: '1', completedAt: '2026-12-08T10:00:00Z' }),
    ]);
    expect(progress.get('a')).toBe('finished');
  });

  it('marks a track started once it has been listened to, and leaves the rest unmarked', () => {
    const progress = progressByTrack([
      aPlay({ trackId: 'a', lastPositionSeconds: 30 }),
      aPlay({ id: 'p2', trackId: 'b', lastPositionSeconds: 0 }),
    ]);
    expect(progress.get('a')).toBe('started');
    expect(progress.get('b')).toBeUndefined();
  });
});

describe('withPlay and newestFirst', () => {
  it('replaces an older copy of the same listen and keeps the newest first', () => {
    const first = aPlay({ id: 'x', startedAt: '2026-12-08T10:00:00Z' });
    const second = aPlay({ id: 'y', startedAt: '2026-12-09T10:00:00Z' });
    const updated = { ...first, lastPositionSeconds: 99 };
    const plays = withPlay(newestFirst([first, second]), updated);
    expect(plays.map((play) => play.id)).toEqual(['y', 'x']);
    expect(plays[1].lastPositionSeconds).toBe(99);
  });
});
