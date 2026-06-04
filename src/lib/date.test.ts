import {
  addDaysToLocalDate,
  msUntilNextLocalMidnight,
  parseLocalDate,
  toLocalDateString,
} from './date';

describe('addDaysToLocalDate', () => {
  it.each([
    ['2026-06-02', 1, '2026-06-03'],
    ['2026-06-02', -6, '2026-05-27'],
    ['2026-05-31', 1, '2026-06-01'],
    ['2026-01-01', -1, '2025-12-31'],
    ['2024-02-28', 1, '2024-02-29'],
    ['2026-03-08', 1, '2026-03-09'],
    ['2026-11-01', 1, '2026-11-02'],
  ])('moves %s by %i days to %s', (start, days, expected) => {
    expect(addDaysToLocalDate(start, days)).toBe(expected);
  });
});

describe('parseLocalDate', () => {
  it('reads the day at local midnight', () => {
    const date = parseLocalDate('2026-06-02');
    expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]).toEqual([
      2026, 5, 2, 0,
    ]);
  });
});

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
