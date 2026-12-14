import { SLEEP_FADE_SECONDS } from '../player-math';
import { FADE_TICK_MS, startSleepFade } from '../sleep-fade';

/** Just the two members the fade touches, plus a count of the pauses it asked for. */
function fakePlayer() {
  return {
    volume: 1,
    pauses: 0,
    pause(): void {
      this.pauses += 1;
    },
  };
}

/** A clock the test moves by hand, so none of this depends on how long anything really takes. */
function fakeClock() {
  const clock = { ms: 0 };
  return { clock, now: () => clock.ms };
}

/** Moves both the clock and the timers, the way time actually passes. */
function pass(clock: { ms: number }, seconds: number): void {
  clock.ms += seconds * 1000;
  jest.advanceTimersByTime(seconds * 1000);
}

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('startSleepFade', () => {
  it('lowers the volume as the fade runs, without pausing part-way', () => {
    const player = fakePlayer();
    const { clock, now } = fakeClock();
    startSleepFade(player, () => {}, now);

    pass(clock, SLEEP_FADE_SECONDS / 2);

    expect(player.volume).toBeCloseTo(0.5);
    expect(player.pauses).toBe(0);
  });

  it('pauses at the end, puts the volume back, and says so once', () => {
    const player = fakePlayer();
    const { clock, now } = fakeClock();
    const finished = jest.fn();
    startSleepFade(player, finished, now);

    pass(clock, SLEEP_FADE_SECONDS);

    expect(player.pauses).toBe(1);
    expect(player.volume).toBe(1);
    expect(finished).toHaveBeenCalledTimes(1);

    // Nothing left ticking: a finished fade must not keep pausing a track played afterwards.
    pass(clock, 60);
    expect(player.pauses).toBe(1);
    expect(finished).toHaveBeenCalledTimes(1);
  });

  it('restores the volume and stops when cancelled part-way', () => {
    const player = fakePlayer();
    const { clock, now } = fakeClock();
    const finished = jest.fn();
    const fade = startSleepFade(player, finished, now);

    pass(clock, SLEEP_FADE_SECONDS / 2);
    fade.cancel();

    expect(player.volume).toBe(1);
    expect(player.pauses).toBe(0);

    pass(clock, SLEEP_FADE_SECONDS);
    expect(player.pauses).toBe(0);
    expect(finished).not.toHaveBeenCalled();
    expect(player.volume).toBe(1);
  });

  it('finishes rather than overruns when the phone was busy and the clock jumped', () => {
    const player = fakePlayer();
    const { clock, now } = fakeClock();
    const finished = jest.fn();
    startSleepFade(player, finished, now);

    // One tick's worth of timer, a minute's worth of wall clock — a sleeping phone.
    clock.ms += 60_000;
    jest.advanceTimersByTime(FADE_TICK_MS);

    expect(player.pauses).toBe(1);
    expect(finished).toHaveBeenCalledTimes(1);
  });

  it('never leaves the volume outside what the audio module accepts', () => {
    const player = fakePlayer();
    const { clock, now } = fakeClock();
    startSleepFade(player, () => {}, now);

    for (let step = 0; step < SLEEP_FADE_SECONDS * 10; step += 1) {
      pass(clock, 0.1);
      expect(player.volume).toBeGreaterThanOrEqual(0);
      expect(player.volume).toBeLessThanOrEqual(1);
    }
  });
});
