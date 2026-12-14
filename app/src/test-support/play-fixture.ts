import type { Play } from '@/listening/plays';

/** A listen with sensible defaults, so each test states only what it is about. */
export function aPlay(overrides: Partial<Play> = {}): Play {
  return {
    id: 'p1',
    trackId: 'a',
    startedAt: '2026-12-09T10:00:00.000Z',
    updatedAt: '2026-12-09T10:05:00.000Z',
    lastPositionSeconds: 0,
    secondsListened: 0,
    completedAt: null,
    moodBefore: null,
    moodAfter: null,
    ...overrides,
  };
}
