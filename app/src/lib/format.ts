/** "3 min" — track lengths are always whole minutes in the catalog, and read better rounded. */
export function formatDuration(seconds: number): string {
  return `${Math.max(1, Math.round(seconds / 60))} min`;
}

/**
 * "4:12" — a position or a remaining time on the player's scrubber (design §2).
 *
 * Unlike `formatDuration` this never rounds: it is read while the number is moving, so 0:59 must
 * not show as 1 min. Minutes are not wrapped into hours; no track comes close to one.
 */
export function formatClock(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const minutes = Math.floor(safe / 60);
  const remainder = safe % 60;
  return `${minutes}:${remainder.toString().padStart(2, '0')}`;
}

/** Greeting for the current hour, matching the Home wireframe in docs/design/README.md §2. */
export function greeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}
