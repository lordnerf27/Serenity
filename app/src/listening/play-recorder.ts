import type { Mood } from '@/mood/moods';
import { isFromNewSource } from '@/player/player-math';

import { isFinishedAt, listenedBetween, SAVE_EVERY_MS, type Play } from './plays';

/**
 * Turns the player's stream of status updates into rows in `plays`.
 *
 * One listen per time a track is opened (MED-27's "one row per listen"), so a resumed track is a
 * new listen that starts where the last one stopped — which keeps each listen on the day it
 * happened, and the streak honest.
 *
 * Progress is written every 15 s while playing, at once on pause, on finishing and when the app
 * goes to the background (design D7). Writes go out one at a time, in order, so a slow early write
 * can never land after a later one and wind the position back.
 *
 * The player's status does not say which file it describes, so for a moment after a track is
 * opened it still reports the previous one — possibly near its end, which would mark the new
 * listen finished. A new source always starts from the top, so updates are ignored until the
 * position is back at or before where this listen starts.
 *
 * Plain TypeScript with the database and the clock passed in, so every rule is tested without a
 * phone. A listen begun offline is not lost: if creating its row fails, the next save tries again
 * before writing progress, so the listen is recorded once the connection is back — as long as the
 * app is still open by then. The mood check-in (MED-41) rides on the same row: the "before" answer is part of the
 * insert, and the "after" answer is one more field in the same ordered saves. Saving is best effort: a failed write is logged and the next one carries the latest
 * position anyway, because the audio must never wait on — or stop for — the network.
 */

export type PlayPatch = {
  last_position_seconds: number;
  seconds_listened: number;
  completed_at: string | null;
  mood_after: Mood | null;
};

export type PlayStore = {
  /** Creates the row for a new listen and returns it. */
  insert: (trackId: string, positionSeconds: number, moodBefore: Mood | null) => Promise<Play>;
  update: (id: string, patch: PlayPatch) => Promise<void>;
};

type Listen = {
  trackId: string;
  startSeconds: number;
  /** False until the player's updates are about this track (see the note above the class). */
  armed: boolean;
  /** Resolves to the row once it exists, or null if creating it failed (retried on the next save). */
  row: Promise<Play | null>;
  moodBefore: Mood | null;
  positionSeconds: number;
  secondsListened: number;
  completedAt: string | null;
  moodAfter: Mood | null;
  /** The last position seen while playing; null while paused, so a pause is not counted. */
  lastObserved: number | null;
  lastSavedAt: number;
  /** Something has changed since the last save. */
  dirty: boolean;
};

export class PlayRecorder {
  private listen: Listen | null = null;
  private queue: Promise<void> = Promise.resolve();

  constructor(
    private readonly store: PlayStore,
    /** Told about every saved state, so screens can show progress without asking the database. */
    private readonly onSaved: (play: Play) => void,
    private readonly now: () => number = Date.now,
  ) {}

  /**
   * A track has been opened, starting at `positionSeconds`, with the mood check-in's answer from
   * just before it if one was given. Ends the listen before it, if any.
   */
  begin(trackId: string, positionSeconds: number, moodBefore: Mood | null = null): void {
    this.flush();
    const listen: Listen = {
      trackId,
      startSeconds: positionSeconds,
      armed: false,
      row: Promise.resolve(null),
      moodBefore,
      positionSeconds,
      secondsListened: 0,
      completedAt: null,
      moodAfter: null,
      lastObserved: null,
      lastSavedAt: this.now(),
      dirty: false,
    };
    listen.row = this.createRow(listen);
    this.listen = listen;
  }

  /** Creates the listen's row; null when that fails, which leaves it to be tried again. */
  private createRow(listen: Listen): Promise<Play | null> {
    return this.store.insert(listen.trackId, listen.startSeconds, listen.moodBefore).then(
      (play) => {
        this.onSaved(play);
        return play;
      },
      (reason: unknown) => {
        console.warn('Could not start recording a listen', reason);
        return null;
      },
    );
  }

  /** Every status update from the player. Cheap when there is nothing to save. */
  observe(positionSeconds: number, durationSeconds: number, playing: boolean): void {
    const listen = this.listen;
    if (listen === null) return;

    if (!listen.armed) {
      if (!isFromNewSource(positionSeconds, listen.startSeconds)) return;
      listen.armed = true;
    }

    if (!playing) {
      // Paused, stopped, or not started yet. Save what there is, once.
      listen.lastObserved = null;
      this.flush();
      return;
    }

    if (listen.lastObserved !== null) {
      const heard = listenedBetween(listen.lastObserved, positionSeconds);
      if (heard > 0) {
        listen.secondsListened += heard;
        listen.dirty = true;
      }
    }
    listen.lastObserved = positionSeconds;
    if (positionSeconds !== listen.positionSeconds) {
      listen.positionSeconds = positionSeconds;
      listen.dirty = true;
    }

    if (listen.completedAt === null && isFinishedAt(positionSeconds, durationSeconds)) {
      listen.completedAt = new Date(this.now()).toISOString();
      listen.dirty = true;
      this.flush();
    } else if (this.now() - listen.lastSavedAt >= SAVE_EVERY_MS) {
      this.flush();
    }
  }

  /**
   * The check-in's answer after the listen now open — normally answered on the completion screen,
   * once the track has ended. Saved at once rather than with the next progress save, because
   * there may never be one: the track is over.
   */
  recordMoodAfter(mood: Mood): void {
    const listen = this.listen;
    if (listen === null) return;
    listen.moodAfter = mood;
    listen.dirty = true;
    this.flush();
  }

  /** Save now if anything changed — on pause, on close, when the app goes to the background. */
  flush(): void {
    const listen = this.listen;
    if (listen === null || !listen.dirty) return;

    listen.dirty = false;
    listen.lastSavedAt = this.now();
    const patch: PlayPatch = {
      last_position_seconds: Math.round(listen.positionSeconds),
      seconds_listened: Math.round(listen.secondsListened),
      completed_at: listen.completedAt,
      mood_after: listen.moodAfter,
    };

    this.queue = this.queue.then(async () => {
      let play = await listen.row;
      if (play === null) {
        // Begun offline: try to create the row now, and keep this save for next time if that
        // fails too.
        listen.row = this.createRow(listen);
        play = await listen.row;
        if (play === null) {
          listen.dirty = true;
          return;
        }
      }
      try {
        await this.store.update(play.id, patch);
        this.onSaved({
          ...play,
          updatedAt: new Date(this.now()).toISOString(),
          lastPositionSeconds: patch.last_position_seconds,
          secondsListened: patch.seconds_listened,
          completedAt: patch.completed_at,
          moodAfter: patch.mood_after,
        });
      } catch (reason: unknown) {
        // The next save carries the latest numbers, so nothing is lost but this one write.
        console.warn('Could not save listening progress', reason);
        listen.dirty = true;
      }
    });
  }

  /** Resolves once every save asked for so far has been attempted. For tests and sign-out. */
  settled(): Promise<void> {
    return this.queue;
  }
}
