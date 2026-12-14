import { testCatalog } from '@/test-support/catalog-fixture';
import { aPlay } from '@/test-support/play-fixture';

import {
  monthLabel,
  monthParam,
  monthRecap,
  monthsWithListening,
  nextMonth,
  parseMonthParam,
  previousMonth,
} from '../recap';

function at(year: number, month: number, day: number, hour = 12): string {
  return new Date(year, month - 1, day, hour).toISOString();
}

const DECEMBER = { year: 2026, month: 12 };

describe('months', () => {
  it('step across a year boundary', () => {
    expect(previousMonth({ year: 2027, month: 1 })).toEqual(DECEMBER);
    expect(nextMonth(DECEMBER)).toEqual({ year: 2027, month: 1 });
  });

  it('read and write the link form, refusing anything else', () => {
    expect(monthParam({ year: 2026, month: 3 })).toBe('2026-03');
    expect(parseMonthParam('2026-12')).toEqual(DECEMBER);
    expect(parseMonthParam('2026-13')).toBeNull();
    expect(parseMonthParam(undefined)).toBeNull();
  });

  it('are named in words', () => {
    expect(monthLabel(DECEMBER)).toBe('December 2026');
  });

  it('with listening are listed newest first, once each', () => {
    const months = monthsWithListening([
      aPlay({ id: '1', startedAt: at(2026, 11, 3) }),
      aPlay({ id: '2', startedAt: at(2026, 12, 1) }),
      aPlay({ id: '3', startedAt: at(2026, 12, 9) }),
    ]);
    expect(months).toEqual([DECEMBER, { year: 2026, month: 11 }]);
  });
});

describe('monthRecap', () => {
  const plays = [
    // 1–3 December in a row, then 10 December.
    aPlay({
      id: 'a',
      trackId: 'anxiety-ease/track-1',
      startedAt: at(2026, 12, 1),
      secondsListened: 600,
      completedAt: at(2026, 12, 1),
      moodBefore: 2,
      moodAfter: 4,
    }),
    aPlay({
      id: 'b',
      trackId: 'anxiety-ease/track-1',
      startedAt: at(2026, 12, 2),
      secondsListened: 300,
    }),
    aPlay({
      id: 'c',
      trackId: 'study-mode/track-2',
      startedAt: at(2026, 12, 3),
      secondsListened: 120,
      moodBefore: 3,
      moodAfter: 3,
    }),
    aPlay({
      id: 'd',
      trackId: 'study-mode/track-2',
      startedAt: at(2026, 12, 10),
      secondsListened: 90,
    }),
    // Too short to count as a day.
    aPlay({
      id: 'e',
      trackId: 'study-mode/track-3',
      startedAt: at(2026, 12, 20),
      secondsListened: 30,
    }),
    // Last month, and next month: neither counts towards December.
    aPlay({
      id: 'f',
      trackId: 'calm-mind/track-1',
      startedAt: at(2026, 11, 30),
      secondsListened: 1200,
    }),
    aPlay({
      id: 'g',
      trackId: 'calm-mind/track-1',
      startedAt: at(2027, 1, 1),
      secondsListened: 1200,
    }),
  ];

  it('sums only that month', () => {
    const recap = monthRecap(plays, testCatalog, DECEMBER);
    expect(recap.minutes).toBe(19); // 1140 s
    expect(recap.listens).toBe(5);
    expect(recap.daysListened).toBe(4);
    expect(recap.longestStreak).toBe(3);
    expect(recap.finished).toBe(1);
    expect(recap.topTheme?.slug).toBe('anxiety-ease');
    // Two listens each; Stats breaks the tie by the one played last.
    expect(recap.topTrack?.id).toBe('study-mode/track-2');
    expect(recap.moodCheckIns).toBe(2);
    expect(recap.moodBetter).toBe(1);
    expect(recap.minutesLastMonth).toBe(20);
  });

  it('is all zeros and nulls for a month with nothing in it', () => {
    const recap = monthRecap([], testCatalog, DECEMBER);
    expect(recap).toMatchObject({
      minutes: 0,
      listens: 0,
      longestStreak: 0,
      topTheme: null,
      topTrack: null,
    });
  });
});
