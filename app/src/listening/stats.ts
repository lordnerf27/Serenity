import {
  findTrack,
  meditationThemes,
  tracksInTheme,
  type Catalog,
  type Theme,
  type Track,
} from '@/data/catalog';

import { progressByTrack, type Play } from './plays';

/**
 * Everything the Stats screen and the You tab show (MED-40), worked out from the listening
 * history on the phone. Pure, and given "now" rather than reading the clock, so every rule is
 * tested — streaks in particular are easy to get subtly wrong.
 *
 * Days are the phone's local calendar days: a listen at 11 p.m. counts for that evening, wherever
 * the person is. A listen counts for the day it started.
 */

/** A listen shorter than this does not keep a streak alive: opening a track is not a session. */
export const STREAK_MIN_SECONDS = 60;

/** "2026-12-09" in local time — a key for grouping listens by day. */
export function dayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** Whole minutes listened, rounded down so a few seconds never read as a minute. */
export function totalMinutes(plays: Play[]): number {
  return Math.floor(plays.reduce((sum, play) => sum + play.secondsListened, 0) / 60);
}

/** Seconds listened per local day. */
function secondsByDay(plays: Play[]): Map<string, number> {
  const days = new Map<string, number>();
  for (const play of plays) {
    const key = dayKey(new Date(play.startedAt));
    days.set(key, (days.get(key) ?? 0) + play.secondsListened);
  }
  return days;
}

/**
 * Days in a row with at least a minute of listening, ending today — or ending yesterday, so a
 * streak is not shown as broken in the morning before today's listen.
 */
export function streakDays(plays: Play[], now: Date): number {
  const days = secondsByDay(plays);
  const counts = (date: Date) => (days.get(dayKey(date)) ?? 0) >= STREAK_MIN_SECONDS;

  let day = counts(now) ? now : addDays(now, -1);
  let streak = 0;
  while (counts(day)) {
    streak += 1;
    day = addDays(day, -1);
  }
  return streak;
}

export type WeekDay = { label: string; minutes: number; isToday: boolean };

const WEEKDAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** Minutes per day for this week, Monday to Sunday — the You tab's chart (design §2). */
export function thisWeek(plays: Play[], now: Date): WeekDay[] {
  const days = secondsByDay(plays);
  // getDay(): 0 is Sunday. Monday-first, as the wireframe draws it.
  const monday = addDays(now, -((now.getDay() + 6) % 7));
  const today = dayKey(now);
  return WEEKDAY_LABELS.map((label, index) => {
    const key = dayKey(addDays(monday, index));
    return { label, minutes: Math.floor((days.get(key) ?? 0) / 60), isToday: key === today };
  });
}

export type ThemeMinutes = { theme: Theme; minutes: number };

/** Themes by minutes listened, most first, leaving out any under a minute. */
export function topThemes(plays: Play[], catalog: Catalog, limit = 3): ThemeMinutes[] {
  const seconds = new Map<string, number>();
  for (const play of plays) {
    const track = play.trackId === null ? undefined : findTrack(catalog, play.trackId);
    if (track === undefined) continue;
    seconds.set(track.themeSlug, (seconds.get(track.themeSlug) ?? 0) + play.secondsListened);
  }
  return catalog.themes
    .map((theme) => ({ theme, minutes: Math.floor((seconds.get(theme.slug) ?? 0) / 60) }))
    .filter((entry) => entry.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes || a.theme.sortOrder - b.theme.sortOrder)
    .slice(0, limit);
}

export type ThemeProgress = { theme: Theme; finished: number; total: number };

/** "4/10 done" for every meditation theme, in catalog order. */
export function progressByTheme(plays: Play[], catalog: Catalog): ThemeProgress[] {
  const progress = progressByTrack(plays);
  return meditationThemes(catalog).map((theme) => {
    const tracks = tracksInTheme(catalog, theme.slug);
    return {
      theme,
      finished: tracks.filter((track) => progress.get(track.id) === 'finished').length,
      total: tracks.length,
    };
  });
}

export type TrackCount = { track: Track; listens: number };

/** Tracks by how many times they were opened, most first. Ties go to the one played last. */
export function mostPlayed(plays: Play[], catalog: Catalog, limit = 3): TrackCount[] {
  const counts = new Map<string, { listens: number; last: number }>();
  for (const play of plays) {
    if (play.trackId === null) continue;
    const seen = counts.get(play.trackId) ?? { listens: 0, last: 0 };
    counts.set(play.trackId, {
      listens: seen.listens + 1,
      last: Math.max(seen.last, Date.parse(play.startedAt)),
    });
  }
  const found: (TrackCount & { last: number })[] = [];
  for (const [trackId, { listens, last }] of counts) {
    const track = findTrack(catalog, trackId);
    if (track !== undefined) found.push({ track, listens, last });
  }
  return found
    .sort((a, b) => b.listens - a.listens || b.last - a.last)
    .slice(0, limit)
    .map(({ track, listens }) => ({ track, listens }));
}
