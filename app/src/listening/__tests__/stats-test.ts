import { testCatalog } from '@/test-support/catalog-fixture';
import { aPlay } from '@/test-support/play-fixture';

import {
  dayKey,
  mostPlayed,
  progressByTheme,
  streakDays,
  thisWeek,
  topThemes,
  totalMinutes,
} from '../stats';

/** Local-time timestamps, so day boundaries mean the same thing in every test environment. */
function at(year: number, month: number, day: number, hour = 12): string {
  return new Date(year, month - 1, day, hour).toISOString();
}

// Wednesday 9 December 2026, noon local time.
const NOW = new Date(2026, 11, 9, 12);

describe('dayKey', () => {
  it('uses the local calendar day', () => {
    expect(dayKey(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });
});

describe('totalMinutes', () => {
  it('adds up the time listened, rounding down', () => {
    expect(totalMinutes([aPlay({ secondsListened: 90 }), aPlay({ secondsListened: 89 })])).toBe(2);
    expect(totalMinutes([])).toBe(0);
  });
});

describe('streakDays', () => {
  const day = (d: number, seconds = 120) =>
    aPlay({ id: `d${d}`, startedAt: at(2026, 12, d), secondsListened: seconds });

  it('counts consecutive days ending today', () => {
    expect(streakDays([day(9), day(8), day(7)], NOW)).toBe(3);
  });

  it('is not broken in the morning before today’s listen', () => {
    expect(streakDays([day(8), day(7)], NOW)).toBe(2);
  });

  it('stops at the first missed day', () => {
    expect(streakDays([day(9), day(7), day(6)], NOW)).toBe(1);
  });

  it('is zero when the last listen was before yesterday', () => {
    expect(streakDays([day(6)], NOW)).toBe(0);
  });

  it('does not count a day with under a minute of listening', () => {
    expect(streakDays([day(9, 30), day(8)], NOW)).toBe(1);
  });

  it('adds a day’s short listens together', () => {
    expect(streakDays([day(9, 40), { ...day(9, 40), id: 'again' }], NOW)).toBe(1);
  });

  it('crosses a month boundary', () => {
    const plays = [
      aPlay({ id: 'a', startedAt: at(2026, 12, 1), secondsListened: 120 }),
      aPlay({ id: 'b', startedAt: at(2026, 11, 30), secondsListened: 120 }),
    ];
    expect(streakDays(plays, new Date(2026, 11, 1, 20))).toBe(2);
  });
});

describe('thisWeek', () => {
  it('runs Monday to Sunday with today marked', () => {
    const week = thisWeek([], NOW);
    expect(week.map((d) => d.label)).toEqual(['M', 'T', 'W', 'T', 'F', 'S', 'S']);
    expect(week.findIndex((d) => d.isToday)).toBe(2);
  });

  it('puts minutes on the right days and leaves out last week', () => {
    const week = thisWeek(
      [
        aPlay({ id: 'mon', startedAt: at(2026, 12, 7), secondsListened: 600 }),
        aPlay({ id: 'wed', startedAt: at(2026, 12, 9), secondsListened: 300 }),
        aPlay({ id: 'lastSun', startedAt: at(2026, 12, 6), secondsListened: 900 }),
      ],
      NOW,
    );
    expect(week.map((d) => d.minutes)).toEqual([10, 0, 5, 0, 0, 0, 0]);
  });

  it('treats Sunday as the end of the week, not the start', () => {
    const sunday = new Date(2026, 11, 13, 12);
    expect(thisWeek([], sunday)[6].isToday).toBe(true);
  });
});

describe('topThemes', () => {
  it('ranks themes by minutes and leaves out ones under a minute', () => {
    const plays = [
      aPlay({ id: '1', trackId: 'study-mode/track-1', secondsListened: 300 }),
      aPlay({ id: '2', trackId: 'work-mode/track-2', secondsListened: 600 }),
      aPlay({ id: '3', trackId: 'calm-mind/track-1', secondsListened: 30 }),
    ];
    expect(topThemes(plays, testCatalog).map((t) => [t.theme.slug, t.minutes])).toEqual([
      ['work-mode', 10],
      ['study-mode', 5],
    ]);
  });
});

describe('progressByTheme', () => {
  it('counts finished tracks out of every track, for every meditation theme', () => {
    const plays = [
      aPlay({ id: '1', trackId: 'anxiety-ease/track-1', completedAt: at(2026, 12, 9) }),
      aPlay({ id: '2', trackId: 'anxiety-ease/track-2', completedAt: at(2026, 12, 9) }),
      aPlay({ id: '3', trackId: 'anxiety-ease/track-3', lastPositionSeconds: 30 }),
    ];
    const progress = progressByTheme(plays, testCatalog);
    expect(progress).toHaveLength(5);
    const anxiety = progress.find((p) => p.theme.slug === 'anxiety-ease');
    expect(anxiety).toMatchObject({ finished: 2, total: 10 });
  });
});

describe('mostPlayed', () => {
  it('ranks by listens, breaking ties by the most recent', () => {
    const plays = [
      aPlay({ id: '1', trackId: 'study-mode/track-1', startedAt: at(2026, 12, 1) }),
      aPlay({ id: '2', trackId: 'study-mode/track-1', startedAt: at(2026, 12, 2) }),
      aPlay({ id: '3', trackId: 'work-mode/track-1', startedAt: at(2026, 12, 3) }),
      aPlay({ id: '4', trackId: 'calm-mind/track-1', startedAt: at(2026, 12, 4) }),
    ];
    expect(mostPlayed(plays, testCatalog).map((m) => [m.track.id, m.listens])).toEqual([
      ['study-mode/track-1', 2],
      ['calm-mind/track-1', 1],
      ['work-mode/track-1', 1],
    ]);
  });
});
