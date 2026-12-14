import type { Catalog, Theme, Track } from '@/data/catalog';
import { moodTrend } from '@/mood/moods';

import type { Play } from './plays';
import { dayKey, mostPlayed, STREAK_MIN_SECONDS, topThemes, totalMinutes } from './stats';

/**
 * "Your month in calm" (MED-47): one month of listening, summed for the shareable card.
 *
 * Pure and given its month rather than reading the clock, like `stats.ts`, whose rules it reuses
 * so the card can never disagree with the Stats screen. Months are local calendar months, and a
 * listen belongs to the month it started in.
 */

/** A calendar month; `month` is 1–12. */
export type MonthKey = { year: number; month: number };

export type MonthRecap = {
  month: MonthKey;
  minutes: number;
  listens: number;
  /** Days with at least a minute of listening — the same floor the streak uses. */
  daysListened: number;
  /** The longest run of such days inside this month. */
  longestStreak: number;
  finished: number;
  topTheme: Theme | null;
  topTrack: Track | null;
  /** Check-ins with both a before and an after, and how many of them ended better. */
  moodCheckIns: number;
  moodBetter: number;
  minutesLastMonth: number;
};

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function monthOf(date: Date): MonthKey {
  return { year: date.getFullYear(), month: date.getMonth() + 1 };
}

export function previousMonth({ year, month }: MonthKey): MonthKey {
  return month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 };
}

export function nextMonth({ year, month }: MonthKey): MonthKey {
  return month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };
}

export function sameMonth(a: MonthKey, b: MonthKey): boolean {
  return a.year === b.year && a.month === b.month;
}

/** "December 2026" — spelled out here rather than through `Intl`, whose support under Hermes this app has not verified. */
export function monthLabel({ year, month }: MonthKey): string {
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

/** "2026-12", the form a month takes in a link. */
export function monthParam({ year, month }: MonthKey): string {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function parseMonthParam(value: unknown): MonthKey | null {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (match === null) return null;
  const month = Number(match[2]);
  return month >= 1 && month <= 12 ? { year: Number(match[1]), month } : null;
}

export function playsIn(plays: Play[], month: MonthKey): Play[] {
  return plays.filter((play) => sameMonth(monthOf(new Date(play.startedAt)), month));
}

/** Every month with any listening, newest first — the months the recap can step between. */
export function monthsWithListening(plays: Play[]): MonthKey[] {
  const seen = new Map<string, MonthKey>();
  for (const play of plays) {
    const month = monthOf(new Date(play.startedAt));
    seen.set(monthParam(month), month);
  }
  return [...seen.values()].sort((a, b) => b.year - a.year || b.month - a.month);
}

function longestRun(plays: Play[], { year, month }: MonthKey): number {
  const seconds = new Map<string, number>();
  for (const play of plays) {
    const key = dayKey(new Date(play.startedAt));
    seconds.set(key, (seconds.get(key) ?? 0) + play.secondsListened);
  }
  const daysInMonth = new Date(year, month, 0).getDate();
  let best = 0;
  let run = 0;
  for (let day = 1; day <= daysInMonth; day += 1) {
    const counts = (seconds.get(dayKey(new Date(year, month - 1, day))) ?? 0) >= STREAK_MIN_SECONDS;
    run = counts ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

export function monthRecap(plays: Play[], catalog: Catalog, month: MonthKey): MonthRecap {
  const inMonth = playsIn(plays, month);
  const days = new Map<string, number>();
  for (const play of inMonth) {
    const key = dayKey(new Date(play.startedAt));
    days.set(key, (days.get(key) ?? 0) + play.secondsListened);
  }
  const mood = moodTrend(inMonth);

  return {
    month,
    minutes: totalMinutes(inMonth),
    listens: inMonth.length,
    daysListened: [...days.values()].filter((seconds) => seconds >= STREAK_MIN_SECONDS).length,
    longestStreak: longestRun(inMonth, month),
    finished: inMonth.filter((play) => play.completedAt !== null).length,
    topTheme: topThemes(inMonth, catalog, 1)[0]?.theme ?? null,
    topTrack: mostPlayed(inMonth, catalog, 1)[0]?.track ?? null,
    moodCheckIns: mood?.checkIns ?? 0,
    moodBetter: mood?.better ?? 0,
    minutesLastMonth: totalMinutes(playsIn(plays, previousMonth(month))),
  };
}
