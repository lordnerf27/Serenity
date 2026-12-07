/**
 * The rules for a display name, pure so they can be tested.
 *
 * It is shown in the greeting on Home and nowhere else, which is why the rules are so mild: the
 * only genuinely bad values are an empty one and one long enough to break a layout.
 */

export const MAX_DISPLAY_NAME = 40;

/** The sentence to show under the field, or null when the name is fine. */
export function displayNameProblem(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) return 'Enter a name, or leave it as it was.';
  if (trimmed.length > MAX_DISPLAY_NAME) {
    return `Keep it under ${MAX_DISPLAY_NAME} characters.`;
  }
  return null;
}

/** What gets stored: surrounding spaces gone, inner spacing collapsed, capitals left alone. */
export function normalizeDisplayName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

/**
 * The name to greet someone by, or null to greet them without one. Only the first word, so
 * "Ibrahim Kazi Bashir" reads as "Good evening, Ibrahim".
 */
export function greetingName(displayName: string | null): string | null {
  if (displayName === null) return null;
  const first = normalizeDisplayName(displayName).split(' ')[0];
  return first.length === 0 ? null : first;
}
