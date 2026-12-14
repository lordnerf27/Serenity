import type { Play } from '@/listening/plays';

/**
 * The mood check-in's five answers (MED-41), carried over from the legacy web app so a mood saved
 * there means the same thing here: 1 is the worst, 5 the best, and the `plays` table holds the
 * number (`mood_before`, `mood_after`, each checked to be 1–5 by the database).
 *
 * Emoji, not icons, because these are feelings (design §3: "emoji only for moods and onboarding
 * reasons"). Every face has a word too, which is what a screen reader says.
 */

export type Mood = 1 | 2 | 3 | 4 | 5;

export type MoodOption = { value: Mood; emoji: string; label: string };

export const MOODS: readonly MoodOption[] = [
  { value: 1, emoji: '😣', label: 'Stressed' },
  { value: 2, emoji: '😔', label: 'Restless' },
  { value: 3, emoji: '😐', label: 'Neutral' },
  { value: 4, emoji: '🙂', label: 'Good' },
  { value: 5, emoji: '😌', label: 'Peaceful' },
];

export function isMood(value: unknown): value is Mood {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

/** The face and word for a stored mood. */
export function moodOption(mood: Mood): MoodOption {
  // MOODS is ordered by value, so this cannot miss.
  return MOODS[mood - 1];
}

/** A listen with both check-ins answered. */
type CheckedIn = Play & { moodBefore: Mood; moodAfter: Mood };

function isCheckedIn(play: Play): play is CheckedIn {
  return play.moodBefore !== null && play.moodAfter !== null;
}

export type MoodTrend = {
  /** Listens with both a before and an after. */
  checkIns: number;
  /** Of those, how many ended in a better mood than they started. */
  better: number;
  /** Of those, how many ended where they started. */
  same: number;
  /** Mean of the before answers, and of the after answers, to one decimal place. */
  averageBefore: number;
  averageAfter: number;
};

/**
 * How listening has changed this person's mood — the Stats screen's mood section.
 *
 * Only listens with both answers count: a lone "before" says nothing about the change, and
 * pairing it with some other listen's "after" would be inventing one. Null when there are none,
 * so the screen can explain how to get one rather than show zeros.
 */
export function moodTrend(plays: Play[]): MoodTrend | null {
  const pairs = plays.filter(isCheckedIn);
  if (pairs.length === 0) return null;

  const sum = (pick: (play: CheckedIn) => number) =>
    pairs.reduce((total, play) => total + pick(play), 0);
  const average = (pick: (play: CheckedIn) => number) =>
    Math.round((sum(pick) / pairs.length) * 10) / 10;

  return {
    checkIns: pairs.length,
    better: pairs.filter((play) => play.moodAfter > play.moodBefore).length,
    same: pairs.filter((play) => play.moodAfter === play.moodBefore).length,
    averageBefore: average((play) => play.moodBefore),
    averageAfter: average((play) => play.moodAfter),
  };
}

/** The face nearest an average mood, for showing one beside the number. */
export function nearestMood(average: number): Mood {
  const rounded = Math.min(5, Math.max(1, Math.round(average)));
  return rounded as Mood;
}
