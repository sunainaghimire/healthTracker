import {
  calculateProgress,
  calculateTotalMlForDate,
  createWaterEntry,
  validateWaterAmountMl,
  validateWaterGoalMl,
} from './waterService';

describe('validateWaterAmountMl', () => {
  it.each([1, 250, 5000])('accepts %i ml', amountMl => {
    expect(validateWaterAmountMl(amountMl)).toEqual({
      isValid: true,
      amountMl,
    });
  });

  it.each([0, -5, 5001, NaN, Infinity])('rejects %p', amountMl => {
    expect(validateWaterAmountMl(amountMl)).toEqual({
      isValid: false,
      reason: 'out_of_range',
    });
  });
});

describe('validateWaterGoalMl', () => {
  it.each([250, 2000, 10000])('accepts a goal of %i ml', goalMl => {
    expect(validateWaterGoalMl(goalMl)).toEqual({ isValid: true, amountMl: goalMl });
  });

  it.each([0, 249, 10001, NaN])('rejects a goal of %p', goalMl => {
    expect(validateWaterGoalMl(goalMl)).toEqual({ isValid: false, reason: 'out_of_range' });
  });
});

describe('createWaterEntry', () => {
  it('stores ml, UTC time and the local calendar day', () => {
    const now = new Date(2026, 10, 30, 23, 30);
    const entry = createWaterEntry(250, now);

    expect(entry).toMatchObject({
      type: 'water',
      value: 250,
      localDate: '2026-11-30',
      recordedAt: now.toISOString(),
      source: 'manual',
    });
    expect(entry.timezone).toEqual(expect.any(String));
  });

  it('generates distinct ids', () => {
    const now = new Date();
    expect(createWaterEntry(250, now).id).not.toBe(
      createWaterEntry(250, now).id,
    );
  });
});

describe('calculateTotalMlForDate', () => {
  it('sums only entries for the given local date', () => {
    const entries = [
      createWaterEntry(250, new Date(2026, 10, 30, 8)),
      createWaterEntry(500, new Date(2026, 10, 30, 12)),
      createWaterEntry(500, new Date(2026, 10, 29, 12)),
    ];
    expect(calculateTotalMlForDate(entries, '2026-11-30')).toBe(750);
  });

  it('returns 0 when there are no entries', () => {
    expect(calculateTotalMlForDate([], '2026-11-30')).toBe(0);
  });
});

describe('calculateProgress', () => {
  it('returns the fraction of the goal', () => {
    expect(calculateProgress(500, 2000)).toBe(0.25);
  });

  it('caps at 1 when the goal is exceeded', () => {
    expect(calculateProgress(3000, 2000)).toBe(1);
  });

  it('returns 0 for a non-positive goal', () => {
    expect(calculateProgress(500, 0)).toBe(0);
  });
});
