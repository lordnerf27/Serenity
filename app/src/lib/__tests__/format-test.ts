import { formatDuration, greeting } from '../format';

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
