// Both forms on purpose: the namespace for the functions, and a named import for the enum, which
// eslint's import resolver cannot find through the package's star re-export of its types.
import { AndroidImportance } from 'expo-notifications';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { ReminderTime } from './reminder-time';

/**
 * The daily reminder, scheduled on the phone (MED-43). No server sends it: a notification the
 * phone already holds arrives whether or not the app has been opened in a week, and costs nothing.
 *
 * API facts verified against the installed `expo-notifications` 58.1.11 declarations rather than
 * the docs: `scheduleNotificationAsync({ identifier?, content, trigger })`, a `DailyTriggerInput`
 * of `{ type: SchedulableTriggerInputTypes.DAILY, hour, minute, channelId? }`,
 * `cancelScheduledNotificationAsync(identifier)`, `getPermissionsAsync`,
 * `requestPermissionsAsync`, and `setNotificationChannelAsync(channelId, channel)`.
 *
 * **When the permission is asked for.** Never at launch (MED-43). The OS dialog appears only
 * after someone has deliberately turned the reminder on, in onboarding or in Settings — at which
 * point the dialog is the answer to something they just asked for rather than an interruption.
 *
 * None of this has run on a phone yet; it needs a development build.
 */

/**
 * One fixed identifier instead of storing whatever `scheduleNotificationAsync` returns.
 *
 * There is only ever one reminder, and the phone is not where the setting lives — `profiles` is.
 * A fixed id means the schedule can be replaced or cancelled without having to remember anything
 * locally, including after a reinstall.
 */
const REMINDER_ID = 'serenity-daily-reminder';

/** Android groups notifications by channel, and shows the channel name in the system settings. */
const CHANNEL_ID = 'daily-reminder';

/**
 * The words that arrive. Gentle, and never implying anyone has fallen behind: the content bible
 * rules out guilt, and a nudge that nags is one someone turns off.
 */
const CONTENT = {
  title: 'A few quiet minutes?',
  body: 'Whenever suits. Even one track is enough.',
};

/** True when the phone will show notifications, without asking for anything. */
export async function hasReminderPermission(): Promise<boolean> {
  const { granted } = await Notifications.getPermissionsAsync();
  return granted;
}

/**
 * Turns the daily reminder on for `time`, replacing any reminder already set.
 *
 * Asks for the notification permission if it has not been granted — the caller must only reach
 * here because someone switched the reminder on. False means the reminder is not set: either the
 * permission was refused, or the phone would not schedule it, and the caller has to say so rather
 * than show a switch that is lying.
 */
export async function scheduleDailyReminder(time: ReminderTime): Promise<boolean> {
  if (!(await ensurePermission())) return false;
  return writeSchedule(time);
}

/**
 * Puts the reminder back on a phone that is not holding it — a new phone, or a reinstall — using
 * the choice already saved to the account.
 *
 * Separate from `scheduleDailyReminder` for one reason, and it is the whole of MED-43's "asked at
 * a sensible moment": this path runs when the profile is read, which is at launch, so it must
 * never produce a permission dialog. No permission, no reminder, and the screen says off.
 */
export async function restoreDailyReminder(time: ReminderTime): Promise<boolean> {
  if (!(await hasReminderPermission())) return false;
  return writeSchedule(time);
}

async function writeSchedule(time: ReminderTime): Promise<boolean> {
  try {
    await ensureChannel();

    // Cancelled first rather than relying on the identifier being reused, so a failure to
    // schedule cannot leave yesterday's time in place.
    await cancelDailyReminder();
    await Notifications.scheduleNotificationAsync({
      identifier: REMINDER_ID,
      content: CONTENT,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: time.hour,
        minute: time.minute,
        ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
      },
    });
    return true;
  } catch {
    // A phone that will not schedule is not an error anyone can act on; the caller reports that
    // the reminder is off, which is the truth.
    return false;
  }
}

/** Removes the reminder. Safe when there is none — cancelling an unknown identifier is a no-op. */
export async function cancelDailyReminder(): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(REMINDER_ID);
  } catch {
    // Nothing to cancel, or a phone that would not.
  }
}

/**
 * Whether this phone is actually holding the reminder.
 *
 * Worth asking because the setting lives on the account while the schedule lives on the phone:
 * a new phone, a reinstall, or notifications turned off in the system settings all leave the
 * account saying "on" and the phone holding nothing.
 */
export async function reminderIsScheduled(): Promise<boolean> {
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    return scheduled.some((request) => request.identifier === REMINDER_ID);
  } catch {
    return false;
  }
}

/** Asks only if it has to: a second dialog is never shown, because the OS only offers one. */
async function ensurePermission(): Promise<boolean> {
  if (await hasReminderPermission()) return true;
  const { granted } = await Notifications.requestPermissionsAsync();
  return granted;
}

/**
 * Android only, and idempotent. Without a channel the notification still arrives, but it lands in
 * a nameless default group that someone cannot turn off on its own.
 */
async function ensureChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Daily reminder',
    importance: AndroidImportance.DEFAULT,
  });
}
