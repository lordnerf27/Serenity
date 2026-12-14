import { meditationThemes, type Catalog, type Persona, type Theme } from '@/data/catalog';

/**
 * The five answers to "What brings you here?" (design §2), and what each one changes.
 *
 * `Persona` itself lives in `src/data/catalog.ts` because it is a column of the `themes` table
 * and of `profiles.persona` (MED-26's migration): the answer is only useful because it matches a
 * theme, and keeping one list of the five values means a sixth cannot be added here and forgotten
 * in the database's check constraint.
 */

export type PersonaChoice = {
  persona: Persona;
  label: string;
  /** Emoji, not an icon: design §3 allows them here, "where they read as feelings". */
  emoji: string;
};

/** In the order the wireframe lists them. */
export const PERSONA_CHOICES: PersonaChoice[] = [
  { persona: 'student', label: 'Studying', emoji: '📚' },
  { persona: 'work', label: 'Work', emoji: '💼' },
  { persona: 'anxiety', label: 'Anxiety', emoji: '🌊' },
  { persona: 'stress', label: 'Stress', emoji: '🪨' },
  { persona: 'relax', label: 'Just want to relax', emoji: '☕' },
];

/**
 * Narrows a value of unknown provenance — a route parameter, a line of JSON off the device — to
 * one of the five answers, or null. Derived from the list above so there is one place where a
 * sixth answer would be added.
 */
export function asPersona(value: unknown): Persona | null {
  const match = PERSONA_CHOICES.find((choice) => choice.persona === value);
  return match?.persona ?? null;
}

/**
 * The theme to put in front of someone who gave this answer, or undefined when the answer was
 * skipped. Every persona matches exactly one theme today; `find` rather than a second lookup
 * table so the mapping cannot fall out of step with the catalog.
 */
export function themeForPersona(catalog: Catalog, persona: Persona | null): Theme | undefined {
  if (persona === null) return undefined;
  return meditationThemes(catalog).find((theme) => theme.persona === persona);
}
