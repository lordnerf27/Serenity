import { findTrack, type Catalog, type Track } from '@/data/catalog';

import { latestPlayByTrack, newestFirst, resumePosition, type Play } from './plays';

/**
 * The Library's lists (MED-39) and Home's "Continue listening", worked out from the history.
 * Pure: plays and catalog in, rows out.
 */

export type ResumableTrack = {
  track: Track;
  /** Where it would resume, in seconds. */
  positionSeconds: number;
};

/**
 * Tracks started and not finished, most recent first — each once, at the position it would resume
 * from. Sleep sounds are left out: they loop, so there is nothing to continue.
 */
export function continueListening(plays: Play[], catalog: Catalog, limit = 3): ResumableTrack[] {
  const latest = [...latestPlayByTrack(plays).values()].sort(
    (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
  );
  const found: ResumableTrack[] = [];
  for (const play of latest) {
    const track = play.trackId === null ? undefined : findTrack(catalog, play.trackId);
    if (track === undefined || track.kind === 'sleep') continue;
    const positionSeconds = resumePosition(play, track.durationSeconds);
    if (positionSeconds > 0) found.push({ track, positionSeconds });
    if (found.length === limit) break;
  }
  return found;
}

export type HistoryEntry = { play: Play; track: Track };

/**
 * Every listen, newest first, with its track. A listen whose track is no longer in the catalog
 * (unpublished) is left out rather than shown as a blank row.
 */
export function history(plays: Play[], catalog: Catalog): HistoryEntry[] {
  const entries: HistoryEntry[] = [];
  for (const play of newestFirst(plays)) {
    const track = play.trackId === null ? undefined : findTrack(catalog, play.trackId);
    if (track !== undefined) entries.push({ play, track });
  }
  return entries;
}

/** Favourite track ids, in the order given, as tracks — skipping any no longer in the catalog. */
export function favouriteTracks(trackIds: string[], catalog: Catalog): Track[] {
  const tracks: Track[] = [];
  for (const id of trackIds) {
    const track = findTrack(catalog, id);
    if (track !== undefined) tracks.push(track);
  }
  return tracks;
}
