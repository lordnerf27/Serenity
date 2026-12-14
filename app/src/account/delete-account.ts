import { NOT_CONFIGURED_PROBLEM, type AuthProblem } from '@/auth/auth-errors';
import { supabase } from '@/lib/supabase';
import { forgetAnswers } from '@/onboarding/onboarding-store';
import { cancelDailyReminder } from '@/reminders/reminder-schedule';

/**
 * Deletes the signed-in account and everything stored about it (MED-30), then clears what this
 * phone kept for it.
 *
 * The server side is one database function, `public.delete_my_account()` (migration
 * `20261215120000`): it deletes the caller's `auth.users` row, and every table holding their data
 * cascades from it in the same transaction. So it either all goes or none of it does, which is
 * what lets the failure message below promise that nothing was deleted.
 *
 * The phone holds two things of its own: the onboarding answers' cache and the scheduled daily
 * reminder. Both are cleared only after the server has confirmed — clearing them first would
 * leave a person whose deletion failed with a reminder silently gone.
 *
 * Signing out is the caller's job (the auth context), which owns the session.
 */

export const DELETE_FAILED_PROBLEM: AuthProblem = {
  message:
    'Your account could not be deleted just now, and nothing has been removed. Check your connection and try again.',
};

export async function deleteAccount(userId: string): Promise<AuthProblem | null> {
  if (supabase === null) return NOT_CONFIGURED_PROBLEM;

  try {
    const { error } = await supabase.rpc('delete_my_account');
    if (error !== null) return DELETE_FAILED_PROBLEM;
  } catch {
    return DELETE_FAILED_PROBLEM;
  }

  await Promise.all([cancelDailyReminder(), forgetAnswers(userId)]);
  return null;
}
