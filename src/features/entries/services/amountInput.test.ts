import { parseAmountInput } from './amountInput';

describe('parseAmountInput', () => {
  it.each([
    ['250', 250],
    ['  250  ', 250],
    ['250.5', 250.5],
    ['250,5', 250.5],
    ['0', 0],
  ])('reads %p as %p', (text, expected) => {
    expect(parseAmountInput(text)).toBe(expected);
  });

  it.each(['', '   ', 'abc', '12abc', '-5', '1e3', '1.2.3', '1,2,3', '.5', '5.'])(
    'rejects %p',
    text => {
      expect(parseAmountInput(text)).toBeNull();
    },
  );
});
