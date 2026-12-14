import type { Persona } from '@/data/catalog';

import { asPersona } from './personas';

/**
 * What onboarding collects, and how it is written down.
 *
 * The shape mirrors three columns of `profiles` — `persona`, `goals`,
 * `onboarding_completed_at` — which are live as of 7 December (checked against the REST API, not
 * assumed from the migration file). `answersFromRow` and `rowFromAnswers` are that mapping.
 *
 * Parsing is separate from storage, and deliberately paranoid about both sources. The JSON comes
 * off the device, where a half-written record, an older version of the app or a hand-edited value
 * are all possible; the row comes off a server that a future migration could widen. Anything
 * neither recognises reads as "no answer", which only costs a personalisation.
 */

export type OnboardingAnswers = {
  /** The answer to "What brings you here?", or null when it was skipped. */
  persona: Persona | null;
  /** Every answer picked. One today; the question may become multi-select (`profiles.goals`). */
  goals: Persona[];
  /** ISO timestamp. Set once, and its presence is what "onboarding is done" means. */
  completedAt: string;
};

/** The three `profiles` columns the answers live in. Nullable as the database has them. */
export type AnswerRow = {
  persona: string | null;
  goals: string[] | null;
  onboarding_completed_at: string | null;
};

/** The personas in an unknown list, with anything unrecognised dropped. */
function personaList(value: unknown): Persona[] {
  if (!Array.isArray(value)) return [];
  return value.map(asPersona).filter((persona): persona is Persona => persona !== null);
}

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

  return {
    persona: asPersona(record.persona),
    goals: personaList(record.goals),
    completedAt: record.completedAt,
  };
}

/**
 * Null when the row says onboarding has not been finished — which includes a missing row, and a
 * row whose other answers are set but whose timestamp is not.
 */
export function answersFromRow(row: AnswerRow | null): OnboardingAnswers | null {
  if (row === null) return null;
  if (typeof row.onboarding_completed_at !== 'string' || row.onboarding_completed_at.length === 0) {
    return null;
  }
  return {
    persona: asPersona(row.persona),
    goals: personaList(row.goals),
    completedAt: row.onboarding_completed_at,
  };
}

export function rowFromAnswers(answers: OnboardingAnswers): AnswerRow {
  return {
    persona: answers.persona,
    goals: answers.goals,
    onboarding_completed_at: answers.completedAt,
  };
}
