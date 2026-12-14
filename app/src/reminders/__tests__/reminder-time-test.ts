import {
  DEFAULT_REMINDER_TIME,
  formatReminderTime,
  parseReminderTime,
  reminderTimeLabel,
  stepReminderTime,
  STEP_MINUTES,
} from '../reminder-time';

describe('parseReminderTime', () => {
  it('reads what Postgres hands back for a `time` column', () => {
    expect(parseReminderTime('21:00:00')).toEqual({ hour: 21, minute: 0 });
    expect(parseReminderTime('07:30:00')).toEqual({ hour: 7, minute: 30 });
  });

  it('reads it without the seconds, and with fractional seconds', () => {
    expect(parseReminderTime('21:15')).toEqual({ hour: 21, minute: 15 });
    expect(parseReminderTime('21:15:00.5')).toEqual({ hour: 21, minute: 15 });
  });

  it('is null for a reminder that was never set', () => {
    expect(parseReminderTime(null)).toBeNull();
    expect(parseReminderTime(undefined)).toBeNull();
    expect(parseReminderTime('')).toBeNull();
  });

  it('refuses a time that is not one, rather than guessing at it', () => {
    for (const bad of ['9pm', '24:00:00', '21:60:00', '21', 'now', '-1:00']) {
      expect(parseReminderTime(bad)).toBeNull();
    }
  });
});

describe('formatReminderTime', () => {
  it('writes the `HH:MM:SS` the column takes', () => {
    expect(formatReminderTime({ hour: 21, minute: 0 })).toBe('21:00:00');
    expect(formatReminderTime({ hour: 7, minute: 5 })).toBe('07:05:00');
    expect(formatReminderTime({ hour: 0, minute: 0 })).toBe('00:00:00');
  });

  it('round-trips, so the time shown is the time stored', () => {
    const time = { hour: 6, minute: 45 };
    expect(parseReminderTime(formatReminderTime(time))).toEqual(time);
  });
});

describe('reminderTimeLabel', () => {
  it('writes it the way the wireframe does', () => {
    expect(reminderTimeLabel({ hour: 21, minute: 0 })).toBe('9:00 pm');
    expect(reminderTimeLabel(DEFAULT_REMINDER_TIME)).toBe('9:00 pm');
  });

  it('gets both ends of the day right, where 12-hour clocks go wrong', () => {
    expect(reminderTimeLabel({ hour: 0, minute: 0 })).toBe('12:00 am');
    expect(reminderTimeLabel({ hour: 0, minute: 30 })).toBe('12:30 am');
    expect(reminderTimeLabel({ hour: 12, minute: 0 })).toBe('12:00 pm');
    expect(reminderTimeLabel({ hour: 11, minute: 59 })).toBe('11:59 am');
    expect(reminderTimeLabel({ hour: 13, minute: 5 })).toBe('1:05 pm');
  });
});

describe('stepReminderTime', () => {
  it('moves by one step a tap, in both directions', () => {
    expect(stepReminderTime({ hour: 21, minute: 0 }, 1)).toEqual({
      hour: 21,
      minute: STEP_MINUTES,
    });
    expect(stepReminderTime({ hour: 21, minute: 0 }, -1)).toEqual({ hour: 20, minute: 45 });
  });

  it('wraps around midnight rather than stopping or going negative', () => {
    expect(stepReminderTime({ hour: 23, minute: 45 }, 1)).toEqual({ hour: 0, minute: 0 });
    expect(stepReminderTime({ hour: 0, minute: 0 }, -1)).toEqual({ hour: 23, minute: 45 });
    expect(stepReminderTime({ hour: 0, minute: 0 }, -5)).toEqual({ hour: 22, minute: 45 });
  });

  it('snaps a time that is not on the grid to the nearest one, rather than carrying it around', () => {
    // 21:07 is nearer 21:00 than 21:15, so that is where the stepper picks it up from.
    expect(stepReminderTime({ hour: 21, minute: 7 }, 0)).toEqual({ hour: 21, minute: 0 });
    expect(stepReminderTime({ hour: 21, minute: 7 }, 1)).toEqual({ hour: 21, minute: 15 });
    expect(stepReminderTime({ hour: 21, minute: 8 }, 0)).toEqual({ hour: 21, minute: 15 });
  });

  it('always lands on a real time of day, whatever it is handed', () => {
    let time = DEFAULT_REMINDER_TIME;
    for (let tap = 0; tap < 24 * 4 + 3; tap += 1) {
      time = stepReminderTime(time, 1);
      expect(time.hour).toBeGreaterThanOrEqual(0);
      expect(time.hour).toBeLessThanOrEqual(23);
      expect(time.minute).toBeGreaterThanOrEqual(0);
      expect(time.minute).toBeLessThanOrEqual(59);
      expect(time.minute % STEP_MINUTES).toBe(0);
    }
  });
});
