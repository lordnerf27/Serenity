import { aPlay } from '@/test-support/play-fixture';

import { isMood, MOODS, moodOption, moodTrend, nearestMood } from '../moods';

describe('moods', () => {
  it('has five answers, worst to best, each with a word for screen readers', () => {
    expect(MOODS.map((mood) => mood.value)).toEqual([1, 2, 3, 4, 5]);
    expect(MOODS.every((mood) => mood.label.length > 0)).toBe(true);
    expect(moodOption(5).label).toBe('Peaceful');
  });

  it('accepts only the five stored values', () => {
    expect([1, 2, 3, 4, 5].every(isMood)).toBe(true);
    expect([0, 6, 2.5, null, '3'].some(isMood)).toBe(false);
  });

  it('rounds an average to the nearest face, within the scale', () => {
    expect(nearestMood(2.4)).toBe(2);
    expect(nearestMood(2.5)).toBe(3);
    expect(nearestMood(0.2)).toBe(1);
  });
});

describe('moodTrend', () => {
  it('is null until a listen has both answers', () => {
    expect(moodTrend([])).toBeNull();
    expect(moodTrend([aPlay({ moodBefore: 2 }), aPlay({ moodAfter: 4 })])).toBeNull();
  });

  it('counts only listens with both answers, and how many ended better or the same', () => {
    const trend = moodTrend([
      aPlay({ id: '1', moodBefore: 2, moodAfter: 4 }),
      aPlay({ id: '2', moodBefore: 3, moodAfter: 3 }),
      aPlay({ id: '3', moodBefore: 4, moodAfter: 3 }),
      aPlay({ id: '4', moodBefore: 1 }),
    ]);
    expect(trend).toEqual({
      checkIns: 3,
      better: 1,
      same: 1,
      averageBefore: 3,
      averageAfter: 3.3,
    });
  });
});
