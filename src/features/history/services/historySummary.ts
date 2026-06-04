import { en } from '../../../i18n/en';
import { formatDayLabel } from '../../../lib/format';
import type { UnitSystem } from '../../../lib/units';
import { formatWaterAmount } from '../../entries';
import type { HistoryDay } from '../types';
import { calculateAverageMl, findBestDay } from './historyService';

/** The text alternative for the chart: what a sighted user reads off the bars, in words. */
export function buildChartSummary(
  days: readonly HistoryDay[],
  unitSystem: UnitSystem,
  periodLabel: string,
): string {
  const best = findBestDay(days);
  if (best === null) {
    return `${en.history.chartSummary(periodLabel, formatWaterAmount(0, unitSystem))} ${en.history.chartNoData}`;
  }
  const average = formatWaterAmount(calculateAverageMl(days), unitSystem);
  const bestDay = en.history.chartBestDay(
    formatDayLabel(best.localDate),
    formatWaterAmount(best.totalMl, unitSystem),
  );
  return `${en.history.chartSummary(periodLabel, average)} ${bestDay}`;
}
