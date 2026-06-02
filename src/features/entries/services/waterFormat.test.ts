import { flOzToMl } from '../../../lib/units';
import { validateWaterAmountMl, validateWaterGoalMl } from './waterService';
import {
  formatWaterAmount,
  getEditableAmountText,
  getInvalidAmountMessage,
  getInvalidGoalMessage,
  getQuickAddAmountsMl,
  getUnitLabel,
  getUnitName,
  parseWaterInputToMl,
} from './waterFormat';

describe('formatWaterAmount', () => {
  it('rounds millilitres to the nearest 5 for display', () => {
    expect(formatWaterAmount(333, 'metric')).toBe('335 ml');
    expect(formatWaterAmount(2000, 'metric')).toBe('2,000 ml');
  });

  it('shows fluid ounces to one decimal', () => {
    expect(formatWaterAmount(250, 'imperial')).toBe('8.5 fl oz');
    expect(formatWaterAmount(flOzToMl(8), 'imperial')).toBe('8 fl oz');
  });
});

describe('units', () => {
  it('names the unit for labels and for screen readers', () => {
    expect(getUnitLabel('metric')).toBe('ml');
    expect(getUnitLabel('imperial')).toBe('fl oz');
    expect(getUnitName('metric')).toBe('millilitres');
    expect(getUnitName('imperial')).toBe('fluid ounces');
  });
});

describe('getEditableAmountText', () => {
  it('keeps millilitres exact so an untouched edit does not change the stored value', () => {
    expect(getEditableAmountText(333, 'metric')).toBe('333');
  });

  it('shows fluid ounces with at most one decimal', () => {
    expect(getEditableAmountText(250, 'imperial')).toBe('8.5');
    expect(getEditableAmountText(flOzToMl(8), 'imperial')).toBe('8');
  });
});

describe('parseWaterInputToMl', () => {
  it('reads millilitres as typed', () => {
    expect(parseWaterInputToMl('250', 'metric')).toBe(250);
  });

  it('converts fluid ounces to canonical millilitres', () => {
    expect(parseWaterInputToMl('8', 'imperial')).toBeCloseTo(236.588, 3);
  });

  it.each(['', 'abc', '-3', '1e3'])('rejects %p in either unit', text => {
    expect(parseWaterInputToMl(text, 'metric')).toBeNull();
    expect(parseWaterInputToMl(text, 'imperial')).toBeNull();
  });
});

describe('getQuickAddAmountsMl', () => {
  it('uses 250 and 500 ml in metric', () => {
    expect(getQuickAddAmountsMl('metric')).toEqual([250, 500]);
  });

  it('uses 8 and 16 fluid ounces in imperial, stored as millilitres', () => {
    const [small, large] = getQuickAddAmountsMl('imperial');
    expect(small).toBeCloseTo(236.588, 3);
    expect(large).toBeCloseTo(473.176, 3);
  });
});

describe('range messages', () => {
  it('states the limits in millilitres', () => {
    expect(getInvalidAmountMessage('metric')).toBe('Please enter an amount between 1 and 5,000 ml.');
    expect(getInvalidGoalMessage('metric')).toBe('Please enter a goal between 250 and 10,000 ml.');
  });

  it('states the limits in fluid ounces, rounded inward', () => {
    expect(getInvalidAmountMessage('imperial')).toBe(
      'Please enter an amount between 0.1 and 169 fl oz.',
    );
    expect(getInvalidGoalMessage('imperial')).toBe(
      'Please enter a goal between 8.5 and 338.1 fl oz.',
    );
  });

  it('never offers a value in the message that is then rejected', () => {
    expect(validateWaterAmountMl(flOzToMl(0.1)).isValid).toBe(true);
    expect(validateWaterAmountMl(flOzToMl(169)).isValid).toBe(true);
    expect(validateWaterGoalMl(flOzToMl(8.5)).isValid).toBe(true);
    expect(validateWaterGoalMl(flOzToMl(338.1)).isValid).toBe(true);
  });
});
