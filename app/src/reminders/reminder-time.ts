/**
 * The time of day a daily reminder arrives, and the three ways it has to be written down:
 * `profiles.reminder_time` (a Postgres `time`), the phone's scheduler (an hour and a minute), and
 * the screen ("9:00 pm").
 *
 * Kept pure and apart from the scheduling so it can be tested without a phone — the only part of
 * reminders that can be.
 */

export type ReminderTime = {
  /** 0–23. */
  hour: number;
  /** 0–59, always on the step grid when it came from this app. */
  minute: number;
};

/** The wireframe's example (design §2), and a sensible hour to wind down. */
export const DEFAULT_REMINDER_TIME: ReminderTime = { hour: 21, minute: 0 };

/** How far one tap of the time stepper moves. */
export const STEP_MINUTES = 15;

const MINUTES_IN_DAY = 24 * 60;

/** Minutes since midnight. */
function toMinutes(time: ReminderTime): number {
  return time.hour * 60 + time.minute;
}

function fromMinutes(minutes: number): ReminderTime {
  const wrapped = ((minutes % MINUTES_IN_DAY) + MINUTES_IN_DAY) % MINUTES_IN_DAY;
  return { hour: Math.floor(wrapped / 60), minute: wrapped % 60 };
}

/**
 * `HH:MM` or `HH:MM:SS` to an hour and a minute, or null when it is neither.
 *
 * Postgres hands a `time` column back as `21:00:00`; a reminder set by an older build, or by
 * hand, could be anything. Seconds are dropped rather than respected: a reminder is not a
 * stopwatch.
 */
export function parseReminderTime(value: string | null | undefined): ReminderTime | null {
  if (typeof value !== 'string') return null;
  const match = /^(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(value.trim());
  if (match === null) return null;

  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}

/** The `HH:MM:SS` a Postgres `time` column takes. */
export function formatReminderTime(time: ReminderTime): string {
  return `${pad(time.hour)}:${pad(time.minute)}:00`;
}

/** "9:00 pm", as the wireframe writes it. */
export function reminderTimeLabel(time: ReminderTime): string {
  const hour12 = time.hour % 12 === 0 ? 12 : time.hour % 12;
  return `${hour12}:${pad(time.minute)} ${time.hour < 12 ? 'am' : 'pm'}`;
}

/**
 * The time `steps` taps later, wrapping around midnight.
 *
 * A time that is not on the grid is snapped onto it by the first tap, which is what someone
 * pressing a stepper expects — the alternative is carrying 21:07 around forever.
 */
export function stepReminderTime(time: ReminderTime, steps: number): ReminderTime {
  const grid = Math.round(toMinutes(time) / STEP_MINUTES) * STEP_MINUTES;
  return fromMinutes(grid + steps * STEP_MINUTES);
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}
