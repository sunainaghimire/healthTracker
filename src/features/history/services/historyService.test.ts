import {
  buildHistoryDays,
  calculateAverageMl,
  calculateBarFraction,
  calculateScaleMaxMl,
  findBestDay,
  getHistoryRange,
} from './historyService';

describe('getHistoryRange', () => {
  it('covers the given number of days ending on the end date', () => {
    expect(getHistoryRange('2026-06-02', 7)).toEqual({
      startDate: '2026-05-27',
      endDate: '2026-06-02',
    });
  });

  it('a one-day range is just that day', () => {
    expect(getHistoryRange('2026-06-02', 1)).toEqual({
      startDate: '2026-06-02',
      endDate: '2026-06-02',
    });
  });
});

describe('buildHistoryDays', () => {
  it('returns every day oldest first and fills missing days with zero', () => {
    const days = buildHistoryDays(
      [
        { localDate: '2026-05-31', totalMl: 1500 },
        { localDate: '2026-06-02', totalMl: 750 },
      ],
      '2026-06-02',
      4,
    );

    expect(days).toEqual([
      { localDate: '2026-05-30', totalMl: 0 },
      { localDate: '2026-05-31', totalMl: 1500 },
      { localDate: '2026-06-01', totalMl: 0 },
      { localDate: '2026-06-02', totalMl: 750 },
    ]);
  });

  it('ignores totals outside the window', () => {
    const days = buildHistoryDays([{ localDate: '2026-01-01', totalMl: 999 }], '2026-06-02', 3);

    expect(days.map(day => day.totalMl)).toEqual([0, 0, 0]);
  });

  it('crosses a month and a year boundary', () => {
    const days = buildHistoryDays([], '2026-01-02', 4);

    expect(days.map(day => day.localDate)).toEqual([
      '2025-12-30',
      '2025-12-31',
      '2026-01-01',
      '2026-01-02',
    ]);
  });
});

describe('calculateAverageMl', () => {
  it('averages over all days, counting empty days as zero', () => {
    const days = [
      { localDate: 'a', totalMl: 2000 },
      { localDate: 'b', totalMl: 0 },
    ];
    expect(calculateAverageMl(days)).toBe(1000);
  });

  it('is 0 with no days', () => {
    expect(calculateAverageMl([])).toBe(0);
  });
});

describe('findBestDay', () => {
  it('finds the highest day, preferring the most recent on a tie', () => {
    const days = [
      { localDate: '2026-06-01', totalMl: 2000 },
      { localDate: '2026-06-02', totalMl: 2000 },
      { localDate: '2026-06-03', totalMl: 500 },
    ];
    expect(findBestDay(days)?.localDate).toBe('2026-06-02');
  });

  it('is null when nothing was logged', () => {
    expect(findBestDay([{ localDate: '2026-06-01', totalMl: 0 }])).toBeNull();
    expect(findBestDay([])).toBeNull();
  });
});

describe('chart scale', () => {
  it('uses the goal as full height unless a day went past it', () => {
    const days = [{ localDate: 'a', totalMl: 1000 }];
    expect(calculateScaleMaxMl(days, 2000)).toBe(2000);
    expect(calculateScaleMaxMl([{ localDate: 'a', totalMl: 3000 }], 2000)).toBe(3000);
  });

  it('turns a total into a 0..1 bar height', () => {
    expect(calculateBarFraction(500, 2000)).toBe(0.25);
    expect(calculateBarFraction(0, 2000)).toBe(0);
    expect(calculateBarFraction(5000, 2000)).toBe(1);
    expect(calculateBarFraction(100, 0)).toBe(0);
  });
});
