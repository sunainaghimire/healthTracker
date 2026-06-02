import { addDaysToLocalDate } from '../../../lib/date';
import type { DailyTotal, DateRange } from '../../entries';
import type { HistoryDay } from '../types';

/** The inclusive range of `dayCount` days that ends on `endDate`. */
export function getHistoryRange(endDate: string, dayCount: number): DateRange {
  return { startDate: addDaysToLocalDate(endDate, -(dayCount - 1)), endDate };
}

/** One entry per day in the range, oldest first. Days with no entries get a total of 0. */
export function buildHistoryDays(
  totals: readonly DailyTotal[],
  endDate: string,
  dayCount: number,
): HistoryDay[] {
  const totalsByDate = new Map(totals.map(total => [total.localDate, total.totalMl]));
  const { startDate } = getHistoryRange(endDate, dayCount);
  return Array.from({ length: dayCount }, (_, offset) => {
    const localDate = addDaysToLocalDate(startDate, offset);
    return { localDate, totalMl: totalsByDate.get(localDate) ?? 0 };
  });
}

/** Mean daily total over every day in the window, including days with nothing logged. */
export function calculateAverageMl(days: readonly HistoryDay[]): number {
  if (days.length === 0) {
    return 0;
  }
  return days.reduce((sum, day) => sum + day.totalMl, 0) / days.length;
}

/** The day with the highest total, or null when nothing was logged. Ties go to the most recent day. */
export function findBestDay(days: readonly HistoryDay[]): HistoryDay | null {
  return days.reduce<HistoryDay | null>(
    (best, day) => (day.totalMl > 0 && (best === null || day.totalMl >= best.totalMl) ? day : best),
    null,
  );
}

/** The value a full-height bar stands for: the goal, or the best day if that is higher. */
export function calculateScaleMaxMl(days: readonly HistoryDay[], goalMl: number): number {
  return Math.max(goalMl, ...days.map(day => day.totalMl));
}

/** Bar height as a 0..1 fraction of the chart height. */
export function calculateBarFraction(totalMl: number, scaleMaxMl: number): number {
  return scaleMaxMl <= 0 ? 0 : Math.min(totalMl / scaleMaxMl, 1);
}
