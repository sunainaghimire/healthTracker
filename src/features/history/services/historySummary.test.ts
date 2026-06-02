import { buildChartSummary } from './historySummary';

const DAYS = [
  { localDate: '2026-06-01', totalMl: 1000 },
  { localDate: '2026-06-02', totalMl: 2000 },
  { localDate: '2026-06-03', totalMl: 0 },
];

describe('buildChartSummary', () => {
  it('states the average over all days and the highest day', () => {
    const summary = buildChartSummary(DAYS, 'metric', 'Last 7 days');

    expect(summary).toContain('Water for the last 7 days.');
    expect(summary).toContain('Average 1,000 ml per day.');
    expect(summary).toContain('Highest day:');
    expect(summary).toContain('2,000 ml');
  });

  it('uses the chosen unit', () => {
    expect(buildChartSummary(DAYS, 'imperial', 'Last 7 days')).toContain('fl oz');
  });

  it('says nothing was logged instead of naming a best day', () => {
    const summary = buildChartSummary(
      [{ localDate: '2026-06-01', totalMl: 0 }],
      'metric',
      'Last 30 days',
    );

    expect(summary).toContain('Nothing logged.');
    expect(summary).not.toContain('Highest day');
  });
});
