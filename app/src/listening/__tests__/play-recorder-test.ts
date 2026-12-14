import type { Mood } from '@/mood/moods';
import { aPlay } from '@/test-support/play-fixture';

import { PlayRecorder, type PlayPatch, type PlayStore } from '../play-recorder';
import { SAVE_EVERY_MS, type Play } from '../plays';

/** A store that remembers every call, and a clock the test moves by hand. */
function setup(options: { failInsert?: boolean; failInserts?: number; failUpdates?: number } = {}) {
  const inserts: { trackId: string; position: number }[] = [];
  const updates: { id: string; patch: PlayPatch }[] = [];
  const moodsBefore: (Mood | null)[] = [];
  let failuresLeft = options.failUpdates ?? 0;
  let insertFailuresLeft = options.failInserts ?? 0;
  let nextId = 1;

  const store: PlayStore = {
    async insert(trackId, position, moodBefore) {
      inserts.push({ trackId, position });
      moodsBefore.push(moodBefore);
      if (options.failInsert) throw new Error('offline');
      if (insertFailuresLeft > 0) {
        insertFailuresLeft -= 1;
        throw new Error('offline');
      }
      return aPlay({ id: `play-${nextId++}`, trackId, lastPositionSeconds: position, moodBefore });
    },
    async update(id, patch) {
      if (failuresLeft > 0) {
        failuresLeft -= 1;
        throw new Error('offline');
      }
      updates.push({ id, patch });
    },
  };

  const saved: Play[] = [];
  let now = 1_000_000;
  const recorder = new PlayRecorder(
    store,
    (play) => saved.push(play),
    () => now,
  );
  const advance = (ms: number) => {
    now += ms;
  };

  /** Plays from `from` to `to` in the player's half-second steps. */
  const playThrough = (from: number, to: number, duration = 600) => {
    for (let position = from; position <= to; position += 0.5) {
      advance(500);
      recorder.observe(position, duration, true);
    }
  };

  return { recorder, inserts, moodsBefore, updates, saved, advance, playThrough };
}

// Silence the deliberate "could not save" warnings these tests provoke.
beforeEach(() => jest.spyOn(console, 'warn').mockImplementation(() => {}));
afterEach(() => jest.restoreAllMocks());

describe('PlayRecorder', () => {
  it('creates a listen where the track starts', async () => {
    const { recorder, inserts, saved } = setup();
    recorder.begin('track-a', 120);
    await recorder.settled();
    await Promise.resolve();
    expect(inserts).toEqual([{ trackId: 'track-a', position: 120 }]);
    expect(saved[0].trackId).toBe('track-a');
  });

  it('saves every 15 seconds while playing, with the time actually listened', async () => {
    const { recorder, updates, playThrough } = setup();
    recorder.begin('track-a', 0);
    playThrough(0, 20);
    await recorder.settled();

    expect(updates.length).toBeGreaterThanOrEqual(1);
    const first = updates[0].patch;
    expect(first.last_position_seconds).toBeGreaterThanOrEqual(14);
    expect(first.seconds_listened).toBeGreaterThanOrEqual(14);
    expect(first.completed_at).toBeNull();
  });

  it('saves at once on pause, and not again while nothing changes', async () => {
    const { recorder, updates, playThrough, advance } = setup();
    recorder.begin('track-a', 0);
    playThrough(0, 5);
    recorder.observe(5, 600, false);
    await recorder.settled();
    expect(updates).toHaveLength(1);
    expect(updates[0].patch.last_position_seconds).toBe(5);

    advance(SAVE_EVERY_MS * 2);
    recorder.observe(5, 600, false);
    await recorder.settled();
    expect(updates).toHaveLength(1);
  });

  it('does not count a skip forward as listening', async () => {
    const { recorder, updates, playThrough } = setup();
    recorder.begin('track-a', 0);
    playThrough(0, 5);
    playThrough(200, 205);
    recorder.observe(205, 600, false);
    await recorder.settled();
    const patch = updates[updates.length - 1].patch;
    expect(patch.last_position_seconds).toBe(205);
    expect(patch.seconds_listened).toBeLessThanOrEqual(11);
  });

  it('marks the listen finished in the closing fade, and saves straight away', async () => {
    const { recorder, updates, playThrough } = setup();
    recorder.begin('track-a', 580);
    playThrough(580, 590);
    await recorder.settled();
    expect(updates.some((update) => update.patch.completed_at !== null)).toBe(true);
  });

  it('ignores the previous track’s position until the new file is at its start', async () => {
    const { recorder, updates, playThrough } = setup();
    recorder.begin('track-a', 0);
    // The old track's status, near its end, arriving just after the switch.
    recorder.observe(595, 600, true);
    recorder.observe(595.5, 600, true);
    recorder.observe(595.5, 600, false);
    await recorder.settled();
    expect(updates).toHaveLength(0);

    // Then the new file, from the top.
    playThrough(0, 3);
    recorder.observe(3, 600, false);
    await recorder.settled();
    expect(updates).toHaveLength(1);
    expect(updates[0].patch.completed_at).toBeNull();
    expect(updates[0].patch.last_position_seconds).toBe(3);
  });

  it('saves the last listen before starting the next one', async () => {
    const { recorder, updates, inserts, playThrough } = setup();
    recorder.begin('track-a', 0);
    playThrough(0, 4);
    recorder.begin('track-b', 0);
    await recorder.settled();
    expect(inserts.map((insert) => insert.trackId)).toEqual(['track-a', 'track-b']);
    expect(updates).toHaveLength(1);
    expect(updates[0].id).toBe('play-1');
  });

  it('tries a failed save again on the next one', async () => {
    const { recorder, updates, playThrough } = setup({ failUpdates: 1 });
    recorder.begin('track-a', 0);
    playThrough(0, 4);
    recorder.observe(4, 600, false);
    await recorder.settled();
    expect(updates).toHaveLength(0);

    recorder.observe(4, 600, false);
    await recorder.settled();
    expect(updates).toHaveLength(1);
    expect(updates[0].patch.last_position_seconds).toBe(4);
  });

  it('keeps playing quietly when the listen could not be created', async () => {
    const { recorder, updates, playThrough } = setup({ failInsert: true });
    recorder.begin('track-a', 0);
    playThrough(0, 20);
    recorder.observe(20, 600, false);
    await recorder.settled();
    expect(updates).toHaveLength(0);
  });

  it('records a listen begun offline once the connection is back', async () => {
    const { recorder, inserts, updates, playThrough } = setup({ failInserts: 1 });
    recorder.begin('track-a', 0, 3);
    playThrough(0, 4);
    recorder.observe(4, 600, false);
    await recorder.settled();

    expect(inserts).toHaveLength(2);
    expect(updates).toHaveLength(1);
    expect(updates[0].id).toBe('play-1');
    expect(updates[0].patch.last_position_seconds).toBe(4);
  });

  it('stores the mood from before the listen with the new row', async () => {
    const { recorder, moodsBefore, saved } = setup();
    recorder.begin('track-a', 0, 2);
    recorder.begin('track-b', 0);
    await recorder.settled();
    await Promise.resolve();
    expect(moodsBefore).toEqual([2, null]);
    expect(saved[0].moodBefore).toBe(2);
  });

  it('saves the mood after at once, and keeps it in every later save', async () => {
    const { recorder, updates, saved, playThrough } = setup();
    recorder.begin('track-a', 0);
    playThrough(0, 4);
    recorder.observe(4, 600, false);
    recorder.recordMoodAfter(5);
    await recorder.settled();

    const last = updates[updates.length - 1].patch;
    expect(last.mood_after).toBe(5);
    expect(last.last_position_seconds).toBe(4);
    expect(saved[saved.length - 1].moodAfter).toBe(5);
    expect(updates.slice(0, -1).every((update) => update.patch.mood_after === null)).toBe(true);
  });

  it('ignores a mood after when no listen is open', async () => {
    const { recorder, updates } = setup();
    recorder.recordMoodAfter(4);
    await recorder.settled();
    expect(updates).toHaveLength(0);
  });
});
