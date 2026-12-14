import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { useAuth } from '@/auth/auth-context';
import { supabase } from '@/lib/supabase';

import {
  cancelDailyReminder,
  reminderIsScheduled,
  restoreDailyReminder,
  scheduleDailyReminder,
} from '@/reminders/reminder-schedule';
import {
  formatReminderTime,
  parseReminderTime,
  type ReminderTime,
} from '@/reminders/reminder-time';

import { avatarOrDefault, DEFAULT_AVATAR } from './avatar';
import { normalizeDisplayName } from './display-name';

/**
 * The signed-in person's row in `profiles`.
 *
 * The name, the avatar and the daily reminder; the onboarding columns belong to
 * `onboarding-store.ts`. The row itself is created by the `on_auth_user_created` trigger at
 * sign-up (D13), so this never inserts — it reads and updates.
 *
 * The reminder is the one setting that lives in two places at once: the choice belongs to the
 * account, in `profiles`, while the notification that acts on it is held by this phone. They can
 * disagree — a new phone, a reinstall, or notifications turned off in the system settings all
 * leave the account saying "on" and the phone holding nothing — so the two are reconciled when
 * the row is read.
 *
 * Verified live rather than taken from the docs: every column this app uses — `display_name`,
 * `persona`, `goals`, `onboarding_completed_at`, `reminder_enabled`, `reminder_time`,
 * `timezone` — answers 200 through the REST API as of 7 Dec, after the migrations were applied
 * (D29).
 *
 * Like the onboarding answers, what has been read is tagged with the account it was read for, so
 * signing in as someone else cannot show the previous person's name for a frame.
 */

type ProfileValue = {
  /** Null when not loaded yet, or when the person has not set a name. */
  displayName: string | null;
  /** One emoji from `AVATARS`; the default until loaded or when nothing was picked. */
  avatarEmoji: string;
  /**
   * The daily reminder as this phone will actually deliver it: null when it is off, or when the
   * account wants one and the phone is not holding it (refused permission, a reinstall).
   */
  reminder: ReminderTime | null;
  isLoading: boolean;
  /** Resolves to the sentence to show on failure, or null on success. */
  saveDisplayName: (name: string) => Promise<string | null>;
  saveAvatar: (emoji: string) => Promise<string | null>;
  /**
   * Turns the reminder on at `time`, or off when `time` is null, and saves the choice to the
   * account. Resolves to the sentence to show on failure — which includes a refused notification
   * permission, because a switch that springs back needs to say why.
   */
  saveReminder: (time: ReminderTime | null) => Promise<string | null>;
};

const ProfileContext = createContext<ProfileValue | null>(null);

type Fields = { displayName: string | null; avatarEmoji: string; reminder: ReminderTime | null };
type Loaded = Fields & { userId: string };

const NOTHING_SET: Fields = { displayName: null, avatarEmoji: DEFAULT_AVATAR, reminder: null };

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const client = supabase;

  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const current = loaded !== null && loaded.userId === userId ? loaded : null;

  useEffect(() => {
    if (client === null || userId === null) return;

    let cancelled = false;

    void client
      .from('profiles')
      .select('display_name, avatar_emoji, reminder_enabled, reminder_time')
      .eq('id', userId)
      .maybeSingle()
      .then(async ({ data }) => {
        // A missing row and a failed read both read as "nothing set": no name to greet anyone by,
        // and no reminder. Neither is worth an error banner on a screen nobody came here for.
        const row = data as ProfileRow | null;
        const reminder = await resolveReminder(row);
        if (cancelled) return;
        setLoaded({
          userId,
          displayName: row?.display_name ?? null,
          avatarEmoji: avatarOrDefault(row?.avatar_emoji),
          reminder,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [client, userId]);

  const saveDisplayName = useCallback(
    async (name: string) => {
      if (client === null || userId === null) {
        return 'Could not save your name in this build.';
      }

      const displayName = normalizeDisplayName(name);
      const { error } = await client
        .from('profiles')
        .update({ display_name: displayName })
        .eq('id', userId);

      if (error !== null) {
        return 'Could not save your name. Check your connection and try again.';
      }
      setLoaded((previous) => ({ ...fieldsOf(previous, userId), userId, displayName }));
      return null;
    },
    [client, userId],
  );

  const saveAvatar = useCallback(
    async (emoji: string) => {
      if (client === null || userId === null) {
        return 'Could not save your avatar in this build.';
      }
      const avatarEmoji = avatarOrDefault(emoji);
      const { error } = await client
        .from('profiles')
        .update({ avatar_emoji: avatarEmoji })
        .eq('id', userId);
      if (error !== null) {
        return 'Could not save your avatar. Check your connection and try again.';
      }
      setLoaded((previous) => ({ ...fieldsOf(previous, userId), userId, avatarEmoji }));
      return null;
    },
    [client, userId],
  );

  const saveReminder = useCallback<ProfileValue['saveReminder']>(
    async (time) => {
      if (client === null || userId === null) {
        return 'Could not change your reminder in this build.';
      }

      // The phone first: a setting saved to the account that the phone then refuses to act on
      // would show a switch that is on and a reminder that never arrives.
      if (time === null) {
        await cancelDailyReminder();
      } else if (!(await scheduleDailyReminder(time))) {
        return 'Notifications are turned off for Serenity. Turn them on in your phone’s settings to get a reminder.';
      }

      const { error } = await client
        .from('profiles')
        .update({
          reminder_enabled: time !== null,
          reminder_time: time === null ? null : formatReminderTime(time),
        })
        .eq('id', userId);

      if (error !== null) {
        // The phone is already doing what was asked; only the account did not hear about it, so
        // the next phone would not know. Put the phone back rather than leave the two disagreeing.
        if (time !== null) await cancelDailyReminder();
        return 'Could not save your reminder. Check your connection and try again.';
      }

      setLoaded((previous) => ({ ...fieldsOf(previous, userId), userId, reminder: time }));
      return null;
    },
    [client, userId],
  );

  const value = useMemo<ProfileValue>(
    () => ({
      displayName: current?.displayName ?? null,
      avatarEmoji: current?.avatarEmoji ?? DEFAULT_AVATAR,
      reminder: current?.reminder ?? null,
      isLoading: userId !== null && current === null,
      saveDisplayName,
      saveAvatar,
      saveReminder,
    }),
    [userId, current, saveDisplayName, saveAvatar, saveReminder],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

/**
 * What was loaded, as the base a save changes one field of — and only when it belongs to this
 * account. Someone who signed out and in as someone else must not inherit a name, an avatar or a
 * reminder.
 */
function fieldsOf(previous: Loaded | null, userId: string): Fields {
  if (previous === null || previous.userId !== userId) return NOTHING_SET;
  const { displayName, avatarEmoji, reminder } = previous;
  return { displayName, avatarEmoji, reminder };
}

type ProfileRow = {
  display_name: string | null;
  avatar_emoji: string | null;
  reminder_enabled: boolean | null;
  reminder_time: string | null;
};

/**
 * What the reminder is on this phone, given what the account says.
 *
 * The account is the choice; the phone is whether that choice is being kept. When the account
 * wants a reminder the phone is not holding, this schedules it — that is what makes a reminder
 * survive a new phone. When the phone cannot (permission refused, or notifications turned off
 * since), the answer is null: the switch shows off, which is the truth.
 */
async function resolveReminder(row: ProfileRow | null): Promise<ReminderTime | null> {
  if (row === null || row.reminder_enabled !== true) return null;

  const time = parseReminderTime(row.reminder_time);
  if (time === null) return null;
  if (await reminderIsScheduled()) return time;
  // Restoring, not scheduling: this runs at launch, where a permission dialog is forbidden.
  return (await restoreDailyReminder(time)) ? time : null;
}

/** Throws rather than returning null: every caller is inside the provider, mounted at the root. */
export function useProfile(): ProfileValue {
  const value = useContext(ProfileContext);
  if (value === null) {
    throw new Error('useProfile must be used inside ProfileProvider');
  }
  return value;
}
