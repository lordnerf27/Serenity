/**
 * Listening history: one `Play` per time someone opens a track (the `plays` table, MED-27), and
 * the pure rules the app applies to it — when to resume, what counts as finished, how much was
 * actually listened to.
 *
 * Kept free of React, the database and the audio module so each rule is tested on its own.
 */

import { isMood, type Mood } from '@/mood/moods';

export type Play = {
  id: string;
  /** Null only for listens copied from the legacy web app, which have no track (MED-27). */
  trackId: string | null;
  /** ISO timestamps, exactly as the database returns them. */
  startedAt: string;
  updatedAt: string;
  lastPositionSeconds: number;
  secondsListened: number;
  completedAt: string | null;
  /** The mood check-in before and after this listen (MED-41), or null where it was skipped. */
  moodBefore: Mood | null;
  moodAfter: Mood | null;
};

/** The `plays` columns the app reads. */
export type PlayRow = {
  id: string;
  track_id: string | null;
  started_at: string;
  updated_at: string;
  last_position_seconds: number;
  seconds_listened: number;
  completed_at: string | null;
  mood_before: number | null;
  mood_after: number | null;
};

export const PLAY_COLUMNS =
  'id, track_id, started_at, updated_at, last_position_seconds, seconds_listened, completed_at, mood_before, mood_after';

export function playFromRow(row: PlayRow): Play {
  return {
    id: row.id,
    trackId: row.track_id,
    startedAt: row.started_at,
    updatedAt: row.updated_at,
    lastPositionSeconds: row.last_position_seconds,
    secondsListened: row.seconds_listened,
    completedAt: row.completed_at,
    // The database already holds these to 1–5; checked again so the type is earned, not assumed.
    moodBefore: isMood(row.mood_before) ? row.mood_before : null,
    moodAfter: isMood(row.mood_after) ? row.mood_after : null,
  };
}

/**
 * A track counts as finished once you are this close to the end. The last seconds of every track
 * are a fade to silence (the pipeline's ten-second fade, D32), so waiting for the literal end
 * would miss everyone who stops during it.
 */
export const FINISHED_WITHIN_SECONDS = 15;

/** Don't offer to resume a track you barely started: it is quicker to start again. */
export const RESUME_AFTER_SECONDS = 15;

/** Progress is saved this often while playing, as well as on pause, on close and at the end. */
export const SAVE_EVERY_MS = 15_000;

/**
 * The most the position may move between two status updates and still count as listening. The
 * player reports every 500 ms; anything bigger than this is a seek or a skip, which is not time
 * spent listening.
 */
export const MAX_LISTENED_STEP_SECONDS = 2;

export function isFinishedAt(positionSeconds: number, durationSeconds: number): boolean {
  if (!(durationSeconds > 0)) return false;
  return positionSeconds >= durationSeconds - FINISHED_WITHIN_SECONDS;
}

/** Seconds of real listening between two reported positions: forward, and not a jump. */
export function listenedBetween(fromSeconds: number, toSeconds: number): number {
  const step = toSeconds - fromSeconds;
  return step > 0 && step <= MAX_LISTENED_STEP_SECONDS ? step : 0;
}

/** Newest first by when the listen started — the order history is shown and fetched in. */
export function newestFirst(plays: Play[]): Play[] {
  return [...plays].sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));
}

/** The most recent listen of each track. */
export function latestPlayByTrack(plays: Play[]): Map<string, Play> {
  const latest = new Map<string, Play>();
  for (const play of plays) {
    if (play.trackId === null) continue;
    const seen = latest.get(play.trackId);
    if (seen === undefined || Date.parse(play.updatedAt) > Date.parse(seen.updatedAt)) {
      latest.set(play.trackId, play);
    }
  }
  return latest;
}

/**
 * Where to start this track: where the last listen stopped, if that listen is worth resuming,
 * otherwise the beginning. Not worth resuming: finished, barely started, or so near the end that
 * resuming would play only the fade.
 */
export function resumePosition(latest: Play | undefined, durationSeconds: number): number {
  if (latest === undefined || latest.completedAt !== null) return 0;
  const position = latest.lastPositionSeconds;
  if (position < RESUME_AFTER_SECONDS || isFinishedAt(position, durationSeconds)) return 0;
  return position;
}

/** ✓ finished, ◐ started, or nothing — the marks on a theme page (design §2). */
export type TrackProgress = 'finished' | 'started' | null;

/**
 * Finished if any listen ever finished it — starting it again does not take the tick away.
 * Started if it has been listened to at all.
 */
export function progressByTrack(plays: Play[]): Map<string, TrackProgress> {
  const progress = new Map<string, TrackProgress>();
  for (const play of plays) {
    if (play.trackId === null) continue;
    if (play.completedAt !== null) {
      progress.set(play.trackId, 'finished');
    } else if (!progress.has(play.trackId) && play.lastPositionSeconds > 0) {
      progress.set(play.trackId, 'started');
    }
  }
  return progress;
}

/** Puts a listen into the list, replacing an older copy of the same one, newest first. */
export function withPlay(plays: Play[], play: Play): Play[] {
  return newestFirst([play, ...plays.filter((other) => other.id !== play.id)]);
}
