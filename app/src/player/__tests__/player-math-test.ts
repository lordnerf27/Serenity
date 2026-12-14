import {
  clampPosition,
  fadeStartPosition,
  fadeVolume,
  isFromNewSource,
  lapsAfter,
  SLEEP_SOUND_DEFAULT_TIMER,
  SLEEP_FADE_SECONDS,
  progressFraction,
  remainingSeconds,
  seekTarget,
  sleepStopPosition,
  sleepTimerLabel,
  timelinePosition,
  SKIP_SECONDS,
  SLEEP_TIMER_MINUTES,
} from '../player-math';

describe('clampPosition', () => {
  it('keeps a position inside the track', () => {
    expect(clampPosition(42, 600)).toBe(42);
  });

  it('never goes past either end, so ±15s near the edges is safe', () => {
    expect(clampPosition(-15, 600)).toBe(0);
    expect(clampPosition(615, 600)).toBe(600);
  });

  it('returns 0 before the length is known', () => {
    // expo-audio reports a duration of 0 until the file has loaded.
    expect(clampPosition(42, 0)).toBe(0);
  });

  it('falls back to the start on the non-finite values an unloaded player can report', () => {
    expect(clampPosition(Number.NaN, 600)).toBe(0);
    expect(clampPosition(42, Number.NaN)).toBe(0);
    expect(clampPosition(Number.POSITIVE_INFINITY, 600)).toBe(0);
  });
});

describe('progressFraction', () => {
  it('is the share of the track played', () => {
    expect(progressFraction(150, 600)).toBe(0.25);
  });

  it('is 0 rather than NaN before the length is known', () => {
    expect(progressFraction(10, 0)).toBe(0);
  });

  it('stays within 0 and 1', () => {
    expect(progressFraction(-5, 600)).toBe(0);
    expect(progressFraction(900, 600)).toBe(1);
  });
});

describe('remainingSeconds', () => {
  it('counts down to the end of the track', () => {
    expect(remainingSeconds(252, 600)).toBe(348);
  });

  it('is 0 at or past the end', () => {
    expect(remainingSeconds(600, 600)).toBe(0);
    expect(remainingSeconds(900, 600)).toBe(0);
  });
});

describe('seekTarget', () => {
  it('maps a position along the bar to a position in the track', () => {
    expect(seekTarget(0.5, 600)).toBe(300);
    expect(seekTarget(0, 600)).toBe(0);
    expect(seekTarget(1, 600)).toBe(600);
  });

  it('cannot be dragged past the end', () => {
    expect(seekTarget(1.4, 600)).toBe(600);
  });
});

describe('sleepTimerLabel', () => {
  it('reads as a sentence in the player', () => {
    expect(sleepTimerLabel(null)).toBe('off');
    expect(sleepTimerLabel(20)).toBe('20 min');
    expect(sleepTimerLabel('end-of-track')).toBe('End of track');
  });

  it('labels every option the player offers', () => {
    for (const minutes of SLEEP_TIMER_MINUTES) {
      expect(sleepTimerLabel(minutes)).toBe(`${minutes} min`);
    }
  });
});

describe('sleepStopPosition', () => {
  it('stops that many minutes further into the track', () => {
    expect(sleepStopPosition(20, 60)).toBe(60 + 20 * 60);
  });

  it('counts from the start when nothing has played yet', () => {
    expect(sleepStopPosition(10, 0)).toBe(600);
  });

  it('has nothing to count down for "off" or "end of track"', () => {
    expect(sleepStopPosition(null, 60)).toBeNull();
    expect(sleepStopPosition('end-of-track', 60)).toBeNull();
  });
});

describe('the design constants', () => {
  it('skips by 15 seconds and offers the five timer lengths from the design', () => {
    expect(SKIP_SECONDS).toBe(15);
    expect(SLEEP_TIMER_MINUTES).toEqual([10, 20, 30, 45, 60]);
  });
});

describe('the sleep timer fade (MED-35)', () => {
  it('ends the fade at the chosen time, so "20 min" means twenty minutes', () => {
    const stopAt = sleepStopPosition(20, 0);
    expect(stopAt).toBe(1200);
    expect(fadeStartPosition(1200)).toBe(1200 - SLEEP_FADE_SECONDS);
  });

  it('fades from wherever it is when there is less than a fade left', () => {
    expect(fadeStartPosition(4)).toBe(0);
    expect(fadeStartPosition(0)).toBe(0);
  });

  it('runs from full volume to silence', () => {
    expect(fadeVolume(0)).toBe(1);
    expect(fadeVolume(SLEEP_FADE_SECONDS / 2)).toBeCloseTo(0.5);
    expect(fadeVolume(SLEEP_FADE_SECONDS)).toBe(0);
  });

  it('never leaves the 0–1 range the audio module accepts', () => {
    for (const seconds of [-5, -0.1, 0, 1, 9.9, 10, 60, Number.NaN, Number.POSITIVE_INFINITY]) {
      const volume = fadeVolume(seconds);
      expect(volume).toBeGreaterThanOrEqual(0);
      expect(volume).toBeLessThanOrEqual(1);
    }
  });

  it('is silent rather than loud if the fade length is ever nonsense', () => {
    expect(fadeVolume(1, 0)).toBe(0);
    expect(fadeVolume(1, Number.NaN)).toBe(0);
  });
});

describe('lapsAfter and timelinePosition', () => {
  it('counts a jump back of more than half the loop as a lap', () => {
    expect(lapsAfter(0, 599.5, 0.2, 600)).toBe(1);
    expect(lapsAfter(1, 599.5, 0.2, 600)).toBe(2);
  });

  it('does not count ordinary progress or a small step back', () => {
    expect(lapsAfter(0, 10, 10.5, 600)).toBe(0);
    expect(lapsAfter(0, 100, 90, 600)).toBe(0);
  });

  it('counts nothing while the loop length is unknown', () => {
    expect(lapsAfter(0, 500, 0, 0)).toBe(0);
  });

  it('measures across laps, so a 30-minute timer outlasts a 10-minute loop', () => {
    expect(timelinePosition(2, 60, 600)).toBe(1260);
    expect(timelinePosition(0, 60, 600)).toBe(60);
    // A sleep sound's timer is set from the top of the first lap.
    expect(sleepStopPosition(SLEEP_SOUND_DEFAULT_TIMER, 0)).toBe(1800);
  });
});

describe('isFromNewSource', () => {
  it('trusts a position at or just past the start, and nothing further along', () => {
    expect(isFromNewSource(0, 0)).toBe(true);
    expect(isFromNewSource(1.5, 0)).toBe(true);
    expect(isFromNewSource(595, 0)).toBe(false);
    // Resuming at 4:00: the file reports 0 before the seek, which is still the new file.
    expect(isFromNewSource(0, 240)).toBe(true);
  });
});
