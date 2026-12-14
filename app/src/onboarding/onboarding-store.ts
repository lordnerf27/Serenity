import AsyncStorage from '@react-native-async-storage/async-storage';

import { supabase } from '@/lib/supabase';

import {
  answersFromRow,
  parseAnswers,
  rowFromAnswers,
  serializeAnswers,
  type AnswerRow,
  type OnboardingAnswers,
} from './onboarding-answers';

/**
 * Where the onboarding answers live: `profiles` on the server, with a copy on the device.
 *
 * The server is the source of truth, so a new phone knows the answers without asking again (the
 * columns went live on 7 December — D29). The device copy is not a leftover: it is what makes the
 * app open at the same speed with no signal, and what holds an answer that has not reached the
 * server yet. Every read and write still goes through this one module.
 *
 * Reading waits for the server only when the device has nothing — the case where the alternative
 * is asking a question that has already been answered. When the device does have answers they are
 * returned at once and the server is reconciled behind them, so a slow or absent network costs
 * nothing on screen.
 *
 * `AsyncStorage` rather than `expo-secure-store` for the copy: these are preferences, not
 * secrets, and secure-store's size limits are not worth paying for a persona. Keyed by the
 * Supabase user id, so two accounts on one phone do not inherit each other's answers.
 */

function keyFor(userId: string): string {
  return `onboarding:${userId}`;
}

/**
 * The answers for this account, or null when onboarding has not been finished.
 *
 * Never rejects: unreadable storage and an unreachable server both read as "not done". Asking one
 * question again is a far smaller problem than an app that will not open.
 */
export async function readAnswers(userId: string): Promise<OnboardingAnswers | null> {
  const cached = await readCache(userId);
  if (cached !== null) {
    void catchUp(userId, cached);
    return cached;
  }

  const remote = await readRemote(userId);
  if (remote !== null) await writeCache(userId, remote);
  return remote;
}

/**
 * Resolves false only when the device copy could not be written, so the caller can tell whether
 * the answers will survive a restart.
 *
 * The server write is not waited for. Finishing onboarding must not hang on a round trip, and it
 * does not need to: the device copy is the queue, and the next `readAnswers` pushes it up.
 */
export async function writeAnswers(userId: string, answers: OnboardingAnswers): Promise<boolean> {
  const stored = await writeCache(userId, answers);
  void writeRemote(userId, answers);
  return stored;
}

/**
 * Brings the two copies into line, in the background, after the device's answers have already
 * been handed to the app.
 *
 * The server wins when it has answers — someone who redid onboarding on another phone meant it.
 * When it has none, the device's answers are a write that never arrived, and go up now.
 *
 * Deliberately silent: nothing here is worth interrupting someone's evening over, and it runs
 * again on the next launch.
 */
async function catchUp(userId: string, cached: OnboardingAnswers): Promise<void> {
  try {
    const remote = await readRemote(userId);
    if (remote === null) {
      await writeRemote(userId, cached);
      return;
    }
    if (remote.completedAt !== cached.completedAt) await writeCache(userId, remote);
  } catch {
    // Left for the next launch.
  }
}

/**
 * Removes this account's answers from the phone, for an account that has been deleted. The
 * server's copy went with the `profiles` row; this is the one left on the device.
 */
export async function forgetAnswers(userId: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(keyFor(userId));
  } catch {
    // Unreadable storage holds nothing anyone can get back to: the key is the deleted user's id.
  }
}

async function readCache(userId: string): Promise<OnboardingAnswers | null> {
  try {
    return parseAnswers(await AsyncStorage.getItem(keyFor(userId)));
  } catch {
    return null;
  }
}

async function writeCache(userId: string, answers: OnboardingAnswers): Promise<boolean> {
  try {
    await AsyncStorage.setItem(keyFor(userId), serializeAnswers(answers));
    return true;
  } catch {
    return false;
  }
}

/** Null when this build has no Supabase keys, when the row is not there, or when the read fails. */
async function readRemote(userId: string): Promise<OnboardingAnswers | null> {
  if (supabase === null) return null;
  const { data } = await supabase
    .from('profiles')
    .select('persona, goals, onboarding_completed_at')
    .eq('id', userId)
    .maybeSingle();
  return answersFromRow(data as AnswerRow | null);
}

/**
 * Updates rather than inserts: the row is created at sign-up by the `on_auth_user_created`
 * trigger (D13), and the only other writer of these columns is this module.
 */
async function writeRemote(userId: string, answers: OnboardingAnswers): Promise<void> {
  if (supabase === null) return;
  await supabase.from('profiles').update(rowFromAnswers(answers)).eq('id', userId);
}
