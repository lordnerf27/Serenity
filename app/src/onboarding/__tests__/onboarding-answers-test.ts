import { parseAnswers, serializeAnswers, type OnboardingAnswers } from '../onboarding-answers';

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
