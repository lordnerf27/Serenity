import { dayLabel, formatClock, formatDuration, greeting } from '../format';

describe('formatDuration', () => {
  it('reads whole minutes', () => {
    expect(formatDuration(180)).toBe('3 min');
    expect(formatDuration(1200)).toBe('20 min');
  });

  it('rounds to the nearest minute', () => {
    expect(formatDuration(200)).toBe('3 min');
    expect(formatDuration(220)).toBe('4 min');
  });

  it('never reads as zero', () => {
    expect(formatDuration(10)).toBe('1 min');
  });
});

describe('formatClock', () => {
  it('reads as a clock on the scrubber', () => {
    expect(formatClock(252)).toBe('4:12');
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(1200)).toBe('20:00');
  });

  it('pads the seconds', () => {
    expect(formatClock(65)).toBe('1:05');
  });

  it('truncates rather than rounding, so 0:59 never reads as 1:00', () => {
    expect(formatClock(59.9)).toBe('0:59');
  });

  it('shows 0:00 for the values an unloaded player reports', () => {
    expect(formatClock(-1)).toBe('0:00');
    expect(formatClock(Number.NaN)).toBe('0:00');
  });
});

describe('greeting', () => {
  it('changes with the hour', () => {
    expect(greeting(new Date(2026, 11, 7, 6))).toBe('Good morning');
    expect(greeting(new Date(2026, 11, 7, 13))).toBe('Good afternoon');
    expect(greeting(new Date(2026, 11, 7, 21))).toBe('Good evening');
  });

  it('switches on the hour, not inside it', () => {
    expect(greeting(new Date(2026, 11, 7, 11, 59))).toBe('Good morning');
    expect(greeting(new Date(2026, 11, 7, 12, 0))).toBe('Good afternoon');
    expect(greeting(new Date(2026, 11, 7, 17, 59))).toBe('Good afternoon');
    expect(greeting(new Date(2026, 11, 7, 18, 0))).toBe('Good evening');
  });
});

describe('dayLabel', () => {
  const now = new Date(2026, 11, 9, 12);

  it('says Today and Yesterday by calendar day, not by 24 hours', () => {
    expect(dayLabel(new Date(2026, 11, 9, 0, 5), now)).toBe('Today');
    expect(dayLabel(new Date(2026, 11, 8, 23, 55), now)).toBe('Yesterday');
  });

  it('spells out older days, adding the year only when it is not this one', () => {
    expect(dayLabel(new Date(2026, 11, 7, 9), now)).toBe('Mon 7 Dec');
    expect(dayLabel(new Date(2025, 11, 31, 9), now)).toBe('Wed 31 Dec 2025');
  });
});
