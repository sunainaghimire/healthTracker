import {
  flOzToMl,
  getDefaultUnitSystem,
  mlToFlOz,
  roundWaterForDisplay,
} from './units';

describe('conversion', () => {
  it('converts between ml and US fluid ounces', () => {
    expect(mlToFlOz(29.5735295625)).toBeCloseTo(1, 6);
    expect(flOzToMl(8)).toBeCloseTo(236.588, 3);
  });

  it('round-trips without drifting', () => {
    expect(flOzToMl(mlToFlOz(1234))).toBeCloseTo(1234, 6);
  });
});

describe('roundWaterForDisplay', () => {
  it.each([
    [0, 0],
    [2, 0],
    [3, 5],
    [333, 335],
    [2000, 2000],
  ])('rounds %i ml to the nearest 5 ml (%i)', (ml, expected) => {
    expect(roundWaterForDisplay(ml, 'metric')).toBe(expected);
  });

  it('rounds fluid ounces to 0.1', () => {
    expect(roundWaterForDisplay(250, 'imperial')).toBe(8.5);
    expect(roundWaterForDisplay(flOzToMl(8), 'imperial')).toBe(8);
  });

  it('does not change the stored value', () => {
    const stored = 333;
    roundWaterForDisplay(stored, 'metric');
    expect(stored).toBe(333);
  });
});

describe('getDefaultUnitSystem', () => {
  it.each(['en-US', 'en_US', 'es-US', 'en-LR', 'my-MM'])('uses imperial for %s', locale => {
    expect(getDefaultUnitSystem(locale)).toBe('imperial');
  });

  it.each(['en-GB', 'ne-NP', 'de-DE', 'fr', 'en', ''])('uses metric for %p', locale => {
    expect(getDefaultUnitSystem(locale)).toBe('metric');
  });
});
