import { msUntilNextLocalMidnight, toLocalDateString } from './date';

describe('toLocalDateString', () => {
  it('uses the local calendar day, zero padded', () => {
    expect(toLocalDateString(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});

describe('msUntilNextLocalMidnight', () => {
  it('counts the time left in the day', () => {
    expect(msUntilNextLocalMidnight(new Date(2026, 5, 2, 23, 59, 30))).toBe(30_000);
  });

  it('is a full day just after midnight', () => {
    const justAfter = new Date(2026, 5, 2, 0, 0, 0, 0);
    expect(msUntilNextLocalMidnight(justAfter)).toBe(24 * 60 * 60 * 1000);
  });

  it('crosses a month end', () => {
    expect(msUntilNextLocalMidnight(new Date(2026, 4, 31, 23, 0, 0))).toBe(60 * 60 * 1000);
  });

  it('always lands on a local midnight', () => {
    const now = new Date(2026, 2, 28, 15, 20, 10);
    const next = new Date(now.getTime() + msUntilNextLocalMidnight(now));
    expect([next.getHours(), next.getMinutes(), next.getSeconds()]).toEqual([0, 0, 0]);
    expect(toLocalDateString(next)).toBe('2026-03-29');
  });
});
