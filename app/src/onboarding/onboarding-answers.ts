import type { Persona } from '@/data/catalog';

import { asPersona } from './personas';

/**
 * What onboarding collects, and how it is written down.
 *
 * The shape mirrors the columns MED-26's migration adds to `profiles` — `persona`, `goals`,
 * `onboarding_completed_at` — so when that migration is applied (it needs the database password,
 * D18) moving these answers to Supabase is a field-for-field copy rather than a redesign.
 *
 * Parsing is separate from storage, and deliberately paranoid: this JSON comes off the device,
 * where a half-written record, an older version of the app or a hand-edited value are all
 * possible. Anything it does not recognise reads as "no answer", which only costs a
 * personalisation.
 */

export type OnboardingAnswers = {
  /** The answer to "What brings you here?", or null when it was skipped. */
  persona: Persona | null;
  /** Every answer picked. One today; the question may become multi-select (`profiles.goals`). */
  goals: Persona[];
  /** ISO timestamp. Set once, and its presence is what "onboarding is done" means. */
  completedAt: string;
};

export function serializeAnswers(answers: OnboardingAnswers): string {
  return JSON.stringify(answers);
}

/** Null when there is nothing usable stored, which means onboarding has not been done. */
export function parseAnswers(raw: string | null): OnboardingAnswers | null {
  if (raw === null) return null;

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof value !== 'object' || value === null) return null;

  const record = value as Record<string, unknown>;
  // The timestamp is the one field that must be there: it is what marks onboarding as finished.
  if (typeof record.completedAt !== 'string' || record.completedAt.length === 0) return null;

  const goals = Array.isArray(record.goals)
    ? record.goals.map(asPersona).filter((persona): persona is Persona => persona !== null)
    : [];
  const persona = asPersona(record.persona);

  return { persona, goals, completedAt: record.completedAt };
}
