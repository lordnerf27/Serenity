import { DEFAULT_PLAN, findPlan, PLANS, TRIAL_DAYS, trialFootnote, type PlanId } from '../plans';

const IDS: PlanId[] = ['yearly', 'monthly'];

describe('PLANS', () => {
  it('offers exactly the two plans the design shows, yearly first', () => {
    expect(PLANS.map((plan) => plan.id)).toEqual(['yearly', 'monthly']);
  });

  it('has a price and a charge description for each, so no row can render blank', () => {
    for (const plan of PLANS) {
      expect(plan.price.length).toBeGreaterThan(0);
      expect(plan.afterTrial.length).toBeGreaterThan(0);
    }
  });

  it('starts on a plan that exists', () => {
    expect(() => findPlan(DEFAULT_PLAN)).not.toThrow();
  });
});

describe('findPlan', () => {
  it('finds every id in the type', () => {
    for (const id of IDS) {
      expect(findPlan(id).id).toBe(id);
    }
  });
});

describe('trialFootnote', () => {
  it('says the trial length and what happens after it — both required by Apple', () => {
    for (const id of IDS) {
      const footnote = trialFootnote(id);
      expect(footnote).toContain(`${TRIAL_DAYS} days`);
      expect(footnote).toContain(findPlan(id).afterTrial);
      expect(footnote).toContain('Cancel any time');
    }
  });
});
