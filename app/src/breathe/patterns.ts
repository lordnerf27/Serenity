/**
 * The breathing exercises, and the arithmetic that says where in one you are.
 *
 * Kept pure and apart from the screen: the only hard part of a breathing exercise is that the
 * phase you are in has to be derived from a clock rather than counted up, or it drifts — a hold
 * that should last seven seconds slowly becoming eight is exactly the thing that makes the
 * exercise useless. `phaseAt` answers "given this many seconds since you started, where are you",
 * so nothing accumulates error and the screen can be tested without waiting in real time.
 */

export type PhaseKind = 'in' | 'hold-in' | 'out' | 'hold-out';

export type Phase = {
  kind: PhaseKind;
  seconds: number;
};

export type BreathPattern = {
  id: string;
  name: string;
  /** One line under the name, in the person's terms rather than the technique's. */
  description: string;
  phases: Phase[];
};

/** In the order the picker lists them: gentlest first. */
export const PATTERNS: BreathPattern[] = [
  {
    id: 'simple',
    name: 'Simple',
    description: 'In for four, out for six. A longer out-breath is what calms you down.',
    phases: [
      { kind: 'in', seconds: 4 },
      { kind: 'out', seconds: 6 },
    ],
  },
  {
    id: 'box',
    name: 'Box',
    description: 'Four counts each way, round a square. Good for a busy head.',
    phases: [
      { kind: 'in', seconds: 4 },
      { kind: 'hold-in', seconds: 4 },
      { kind: 'out', seconds: 4 },
      { kind: 'hold-out', seconds: 4 },
    ],
  },
  {
    id: '4-7-8',
    name: '4-7-8',
    description: 'In for four, hold for seven, out for eight. The strongest of the three.',
    phases: [
      { kind: 'in', seconds: 4 },
      { kind: 'hold-in', seconds: 7 },
      { kind: 'out', seconds: 8 },
    ],
  },
];

export const DEFAULT_PATTERN = PATTERNS[0];

/** What the big label under the circle reads. */
export function phaseLabel(kind: PhaseKind): string {
  switch (kind) {
    case 'in':
      return 'Breathe in';
    case 'out':
      return 'Breathe out';
    case 'hold-in':
    case 'hold-out':
      return 'Hold';
  }
}

export function cycleSeconds(pattern: BreathPattern): number {
  return pattern.phases.reduce((total, phase) => total + phase.seconds, 0);
}

export type Position = {
  phase: Phase;
  /** Which phase of the cycle, from 0. */
  phaseIndex: number;
  /** How far into this phase, in seconds. */
  secondsIntoPhase: number;
  /** Whole breaths finished, from 0 — what the screen counts. */
  completedCycles: number;
};

/**
 * Where in the pattern you are, `elapsedSeconds` after starting.
 *
 * Negative or non-finite input reads as the very beginning: the one caller measures against a
 * timestamp, and a clock that jumps backwards should restart the breath, not crash the screen.
 */
export function phaseAt(pattern: BreathPattern, elapsedSeconds: number): Position {
  const total = cycleSeconds(pattern);
  const safe = Number.isFinite(elapsedSeconds) && elapsedSeconds > 0 ? elapsedSeconds : 0;

  const completedCycles = Math.floor(safe / total);
  let withinCycle = safe - completedCycles * total;

  for (const [phaseIndex, phase] of pattern.phases.entries()) {
    if (withinCycle < phase.seconds) {
      return { phase, phaseIndex, secondsIntoPhase: withinCycle, completedCycles };
    }
    withinCycle -= phase.seconds;
  }

  // Unreachable: the loop covers the whole cycle and `withinCycle` is less than it. Returning the
  // start of the next breath is the harmless answer if floating-point ever lands exactly on the
  // boundary.
  return {
    phase: pattern.phases[0],
    phaseIndex: 0,
    secondsIntoPhase: 0,
    completedCycles: completedCycles + 1,
  };
}

/** Seconds until the current phase ends — what the screen sleeps for before the next one. */
export function secondsUntilNextPhase(pattern: BreathPattern, elapsedSeconds: number): number {
  const { phase, secondsIntoPhase } = phaseAt(pattern, elapsedSeconds);
  return phase.seconds - secondsIntoPhase;
}
