import { meditationTracks, type Catalog, type Track } from './catalog';

/**
 * "By length" on Explore (design §2): three bands someone can pick a track from when they know
 * how long they have, rather than which theme they want.
 *
 * The wireframe labels them `3–5 min`, `6–10`, `12+`. The first and last are written here as
 * "Up to 5 min" and "11+ min" instead, because the wireframe's numbers describe today's shortest
 * and longest tracks rather than the band: "3–5 min" would start lying the day a two-minute track
 * exists, and a 12+ label would hide an eleven-minute one. Every track lands in exactly one band,
 * whatever its length.
 *
 * Minutes are rounded, so a five-and-a-half-minute track is a six-minute one — the same rounding
 * the list shows beside it.
 */

export type LengthBandId = 'short' | 'medium' | 'long';

export type LengthBand = {
  id: LengthBandId;
  label: string;
  /** Inclusive, in whole minutes. */
  fromMinutes: number;
  /** Inclusive; null means "no upper end". */
  toMinutes: number | null;
};

export const LENGTH_BANDS: LengthBand[] = [
  { id: 'short', label: 'Up to 5 min', fromMinutes: 0, toMinutes: 5 },
  { id: 'medium', label: '6–10 min', fromMinutes: 6, toMinutes: 10 },
  { id: 'long', label: '11+ min', fromMinutes: 11, toMinutes: null },
];

/** The band a length falls in. Never null: the bands cover every length between them. */
export function bandOfSeconds(durationSeconds: number): LengthBand {
  const minutes = Math.round(Math.max(0, durationSeconds) / 60);
  const band = LENGTH_BANDS.find(
    (candidate) =>
      minutes >= candidate.fromMinutes &&
      (candidate.toMinutes === null || minutes <= candidate.toMinutes),
  );
  // The last band has no upper end, so this is only here to satisfy the type.
  return band ?? LENGTH_BANDS[LENGTH_BANDS.length - 1];
}

/**
 * Every meditation of that length, shortest first, across all themes. The sleep loops are left
 * out: their length is a loop's, not a listening time.
 *
 * Across themes on purpose: the point of the filter is "I have ten minutes", which is not a
 * question about themes. Sorted by length rather than by theme for the same reason.
 */
export function tracksInBand(catalog: Catalog, id: LengthBandId): Track[] {
  return meditationTracks(catalog)
    .filter((track) => bandOfSeconds(track.durationSeconds).id === id)
    .sort((a, b) => a.durationSeconds - b.durationSeconds);
}
