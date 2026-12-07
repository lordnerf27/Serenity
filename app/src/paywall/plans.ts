/**
 * What the subscription offer says (design §2).
 *
 * **The prices here are placeholders.** Real ones come from the store: App Store Connect and
 * Google Play hold the price in every currency, RevenueCat reads them back, and the app shows
 * that string (MED-67, MED-42's billing half). Nothing here should survive into the build that
 * goes on sale — `PRICES_ARE_PLACEHOLDERS` exists so the screen admits as much on the way, in the
 * same spirit as the stand-in audio banner (D25).
 */

export type PlanId = 'yearly' | 'monthly';

export type Plan = {
  id: PlanId;
  title: string;
  /** What the price line reads as, placeholder or not. */
  price: string;
  /** The smaller line under it, or undefined. */
  note?: string;
  /** How the footnote describes the charge after the trial. */
  afterTrial: string;
};

export const TRIAL_DAYS = 7;

/** Yearly first: it is the one being recommended, and reading it first frames the monthly price. */
export const PLANS: Plan[] = [
  {
    id: 'yearly',
    title: 'Yearly',
    price: '$39.99 / year',
    note: 'Works out at $3.33 a month',
    afterTrial: '$39.99 a year',
  },
  {
    id: 'monthly',
    title: 'Monthly',
    price: '$6.99 / month',
    afterTrial: '$6.99 a month',
  },
];

export const DEFAULT_PLAN: PlanId = 'yearly';

/** True until the prices come from the store. Drives the note on the screen. */
export const PRICES_ARE_PLACEHOLDERS = true;

/**
 * What the subscription gets you. Written in the present tense about the finished app — the
 * tracks exist as scripts (MED-53 to MED-57) and the sleep sounds are MED-62, so this list is a
 * promise the launch has to keep rather than a description of today's build.
 */
export const BENEFITS = [
  '50 guided tracks across 5 themes',
  'Sleep sounds and a sleep timer',
  'Your streak, stats and history',
];

export function findPlan(id: PlanId): Plan {
  const plan = PLANS.find((candidate) => candidate.id === id);
  if (plan === undefined) {
    // Unreachable while PlanId and PLANS agree; thrown rather than defaulted so that if they ever
    // stop agreeing it fails in a test instead of showing the wrong price.
    throw new Error(`No plan called ${id}`);
  }
  return plan;
}

/** "Free for 7 days, then $39.99 a year. Cancel any time in Settings." */
export function trialFootnote(id: PlanId): string {
  return `Free for ${TRIAL_DAYS} days, then ${findPlan(id).afterTrial}. Cancel any time in Settings.`;
}
