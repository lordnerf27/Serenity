import {
  cycleSeconds,
  DEFAULT_PATTERN,
  PATTERNS,
  phaseAt,
  phaseLabel,
  secondsUntilNextPhase,
  type BreathPattern,
} from '../patterns';

const box = PATTERNS.find((pattern) => pattern.id === 'box') as BreathPattern;
const simple = PATTERNS.find((pattern) => pattern.id === 'simple') as BreathPattern;
const relaxing = PATTERNS.find((pattern) => pattern.id === '4-7-8') as BreathPattern;

describe('PATTERNS', () => {
  it('offers the three exercises from the design, gentlest first', () => {
    expect(PATTERNS.map((pattern) => pattern.id)).toEqual(['simple', 'box', '4-7-8']);
    expect(DEFAULT_PATTERN.id).toBe('simple');
  });

  it('starts every pattern on an in-breath, so nobody is told to exhale air they have not taken', () => {
    for (const pattern of PATTERNS) {
      expect(pattern.phases[0].kind).toBe('in');
    }
  });

  it('gives every phase a positive length and every pattern a name and a description', () => {
    for (const pattern of PATTERNS) {
      expect(pattern.name.length).toBeGreaterThan(0);
      expect(pattern.description.length).toBeGreaterThan(0);
      expect(pattern.phases.length).toBeGreaterThan(1);
      for (const phase of pattern.phases) {
        expect(phase.seconds).toBeGreaterThan(0);
      }
    }
  });

  it('matches the counts the names promise', () => {
    expect(relaxing.phases.map((phase) => phase.seconds)).toEqual([4, 7, 8]);
    expect(box.phases.map((phase) => phase.seconds)).toEqual([4, 4, 4, 4]);
  });
});

describe('cycleSeconds', () => {
  it('is one whole breath', () => {
    expect(cycleSeconds(box)).toBe(16);
    expect(cycleSeconds(simple)).toBe(10);
    expect(cycleSeconds(relaxing)).toBe(19);
  });
});

describe('phaseAt', () => {
  it('starts at the beginning of the in-breath', () => {
    expect(phaseAt(box, 0)).toMatchObject({
      phaseIndex: 0,
      secondsIntoPhase: 0,
      completedCycles: 0,
    });
  });

  it('walks through the phases of one cycle', () => {
    expect(phaseAt(box, 2).phase.kind).toBe('in');
    expect(phaseAt(box, 4).phase.kind).toBe('hold-in');
    expect(phaseAt(box, 9).phase.kind).toBe('out');
    expect(phaseAt(box, 13).phase.kind).toBe('hold-out');
  });

  it('counts whole breaths and starts the next one over', () => {
    expect(phaseAt(box, 16)).toMatchObject({
      phaseIndex: 0,
      secondsIntoPhase: 0,
      completedCycles: 1,
    });
    expect(phaseAt(box, 18).completedCycles).toBe(1);
    expect(phaseAt(box, 161).completedCycles).toBe(10);
  });

  it('does not drift: the phase is derived from the clock, not counted up', () => {
    // Ten minutes of box breathing is 37.5 cycles; second 600 is 8s into cycle 38.
    expect(phaseAt(box, 600)).toMatchObject({ completedCycles: 37, secondsIntoPhase: 0 });
    expect(phaseAt(box, 600).phase.kind).toBe('out');
  });

  it('reads a clock that went backwards or missing as the very start', () => {
    for (const elapsed of [-5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(phaseAt(simple, elapsed)).toMatchObject({ phaseIndex: 0, secondsIntoPhase: 0 });
    }
  });
});

describe('secondsUntilNextPhase', () => {
  it('is how long the screen should wait before changing the instruction', () => {
    expect(secondsUntilNextPhase(simple, 0)).toBe(4);
    expect(secondsUntilNextPhase(simple, 1.5)).toBe(2.5);
    expect(secondsUntilNextPhase(simple, 4)).toBe(6);
    expect(secondsUntilNextPhase(simple, 9.5)).toBe(0.5);
  });

  it('is never zero or negative, so the screen cannot spin', () => {
    for (const pattern of PATTERNS) {
      for (let elapsed = 0; elapsed < cycleSeconds(pattern) * 2; elapsed += 0.5) {
        expect(secondsUntilNextPhase(pattern, elapsed)).toBeGreaterThan(0);
      }
    }
  });
});

describe('phaseLabel', () => {
  it('tells you what to do, in words, for every phase in every pattern', () => {
    for (const pattern of PATTERNS) {
      for (const phase of pattern.phases) {
        expect(['Breathe in', 'Breathe out', 'Hold']).toContain(phaseLabel(phase.kind));
      }
    }
  });
});
