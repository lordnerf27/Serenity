import AsyncStorage from '@react-native-async-storage/async-storage';

import { parseAnswers, serializeAnswers, type OnboardingAnswers } from './onboarding-answers';

/**
 * The device's copy of the onboarding answers.
 *
 * They belong in `profiles` (MED-26's migration adds the columns), but that migration cannot be
 * applied until the database password is available (D18), so they are kept on the device
 * meanwhile. Every read and write goes through this one module, so moving them to Supabase later
 * is a change here and nowhere else.
 *
 * `AsyncStorage` rather than `expo-secure-store`: these are preferences, not secrets, and
 * secure-store's size limits are not worth paying for a persona. Keyed by the Supabase user id,
 * so two accounts on one phone do not inherit each other's answers.
 */

function keyFor(userId: string): string {
  return `onboarding:${userId}`;
}

/** Null when this account has not finished onboarding on this device. */
export async function readAnswers(userId: string): Promise<OnboardingAnswers | null> {
  try {
    return parseAnswers(await AsyncStorage.getItem(keyFor(userId)));
  } catch {
    // Unreadable storage reads as "not done": repeating one question is better than a dead app.
    return null;
  }
}

/** Resolves false when the write failed, so the caller can keep the person out of a loop. */
export async function writeAnswers(userId: string, answers: OnboardingAnswers): Promise<boolean> {
  try {
    await AsyncStorage.setItem(keyFor(userId), serializeAnswers(answers));
    return true;
  } catch {
    return false;
  }
}
