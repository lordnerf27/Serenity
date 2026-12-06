/** "3 min" — track lengths are always whole minutes in the catalog, and read better rounded. */
export function formatDuration(seconds: number): string {
  return `${Math.max(1, Math.round(seconds / 60))} min`;
}

/** Greeting for the current hour, matching the Home wireframe in docs/design/README.md §2. */
export function greeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}
