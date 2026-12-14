import {
  answersFromRow,
  parseAnswers,
  rowFromAnswers,
  serializeAnswers,
  type OnboardingAnswers,
} from '../onboarding-answers';

const answers: OnboardingAnswers = {
  persona: 'anxiety',
  goals: ['anxiety'],
  completedAt: '2026-12-07T10:00:00.000Z',
};

describe('serializeAnswers and parseAnswers', () => {
  it('survive a round trip', () => {
    expect(parseAnswers(serializeAnswers(answers))).toEqual(answers);
  });

  it('read nothing stored as onboarding not done', () => {
    expect(parseAnswers(null)).toBeNull();
  });

  it('read a skipped question as an answer that is still complete', () => {
    const skipped: OnboardingAnswers = {
      persona: null,
      goals: [],
      completedAt: answers.completedAt,
    };
    expect(parseAnswers(serializeAnswers(skipped))).toEqual(skipped);
  });
});

describe('parseAnswers on records it should not trust', () => {
  it('discards a half-written or hand-edited record rather than throwing', () => {
    for (const raw of [
      '',
      '{',
      'null',
      '[]',
      '"done"',
      '{"persona":"anxiety"}',
      '{"completedAt":""}',
    ]) {
      expect(parseAnswers(raw)).toBeNull();
    }
  });

  it('drops a persona it does not recognise, keeping the rest', () => {
    const parsed = parseAnswers(
      '{"persona":"astronaut","goals":["astronaut","stress"],"completedAt":"2026-12-07T10:00:00.000Z"}',
    );
    expect(parsed).toEqual({
      persona: null,
      goals: ['stress'],
      completedAt: '2026-12-07T10:00:00.000Z',
    });
  });

  it('copes with goals that are not a list', () => {
    const parsed = parseAnswers('{"goals":"stress","completedAt":"2026-12-07T10:00:00.000Z"}');
    expect(parsed?.goals).toEqual([]);
  });
});

describe('answersFromRow', () => {
  it('reads the three profiles columns', () => {
    expect(
      answersFromRow({
        persona: 'stress',
        goals: ['stress', 'anxiety'],
        onboarding_completed_at: '2026-12-07T10:00:00.000Z',
      }),
    ).toEqual({
      persona: 'stress',
      goals: ['stress', 'anxiety'],
      completedAt: '2026-12-07T10:00:00.000Z',
    });
  });

  it('is "not done" for a missing row, which is what a new account has', () => {
    expect(answersFromRow(null)).toBeNull();
  });

  it('is "not done" until the timestamp is set, whatever else the row says', () => {
    expect(
      answersFromRow({ persona: 'work', goals: ['work'], onboarding_completed_at: null }),
    ).toBeNull();
    expect(answersFromRow({ persona: null, goals: null, onboarding_completed_at: '' })).toBeNull();
  });

  it('survives a skipped question and an empty goals array', () => {
    expect(
      answersFromRow({ persona: null, goals: [], onboarding_completed_at: '2026-12-07T10:00:00Z' }),
    ).toEqual({ persona: null, goals: [], completedAt: '2026-12-07T10:00:00Z' });
  });

  it('drops a persona the app does not know, rather than trusting the column', () => {
    expect(
      answersFromRow({
        persona: 'sleep',
        goals: ['stress', 'sleep'],
        onboarding_completed_at: '2026-12-07T10:00:00Z',
      }),
    ).toEqual({ persona: null, goals: ['stress'], completedAt: '2026-12-07T10:00:00Z' });
  });
});

describe('rowFromAnswers', () => {
  it('writes the columns back under their database names', () => {
    expect(
      rowFromAnswers({
        persona: 'relax',
        goals: ['relax'],
        completedAt: '2026-12-07T10:00:00.000Z',
      }),
    ).toEqual({
      persona: 'relax',
      goals: ['relax'],
      onboarding_completed_at: '2026-12-07T10:00:00.000Z',
    });
  });

  it('round-trips through the row, so neither copy can drift from the other', () => {
    const answers = {
      persona: 'student' as const,
      goals: ['student' as const],
      completedAt: '2026-12-07T10:00:00.000Z',
    };
    expect(answersFromRow(rowFromAnswers(answers))).toEqual(answers);
  });

  it('round-trips a skipped question too', () => {
    const skipped = { persona: null, goals: [], completedAt: '2026-12-07T10:00:00.000Z' };
    expect(answersFromRow(rowFromAnswers(skipped))).toEqual(skipped);
  });
});
