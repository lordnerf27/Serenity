/**
 * Where the player gets audio from.
 *
 * None of the 50 planned tracks has a recording yet: the voice needs the ElevenLabs key (MED-11)
 * and the finished files need the R2 bucket (MED-29), so every `Track.audioUrl` is null today.
 *
 * Rather than ship a player that cannot play, it falls back to one real file that already exists
 * — a track from the legacy web app, in the public Supabase bucket — and says so on screen (see
 * `isSample` below, and the banner in the player). That is the whole of the stand-in: when a
 * track gains its own `audioUrl`, this file stops being consulted for it, and once all 50 have
 * one, this module and the banner can be deleted together (D25).
 */

import type { Track } from '@/data/catalog';

/**
 * A real 10-minute track from the legacy app, long enough to exercise scrubbing and ±15s.
 * Verified reachable 7 Dec 2026: HTTP 200, `audio/mpeg`, 4.0 MB.
 */
const SAMPLE_URL =
  'https://ndvsnpxdcjkgeeyogrex.supabase.co/storage/v1/object/public/Audio/10%20min%20track%20-%20ANXIETY.mp3';

export type ResolvedAudio = {
  uri: string;
  /** True when this is the stand-in rather than the track's own recording, so the UI can say so. */
  isSample: boolean;
};

export function resolveAudio(track: Track): ResolvedAudio {
  if (track.audioUrl !== null) {
    return { uri: track.audioUrl, isSample: false };
  }
  return { uri: SAMPLE_URL, isSample: true };
}
