import { addDaysToLocalDate } from '../../../lib/date';
import type { DailyValue } from '../../../lib/series';
import type { SeriesDay } from '../types';

/** One entry per day in the window, oldest first. Days with nothing logged keep a null value. */
export function buildSeriesDays(
  values: readonly DailyValue[],
  endDate: string,
  dayCount: number,
): SeriesDay[] {
  const valuesByDate = new Map(values.map(item => [item.localDate, item.value]));
  const startDate = addDaysToLocalDate(endDate, -(dayCount - 1));
  return Array.from({ length: dayCount }, (_, offset) => {
    const localDate = addDaysToLocalDate(startDate, offset);
    return { localDate, value: valuesByDate.get(localDate) ?? null };
  });
}

/** The values of the days that have one, in order. */
export function loggedValues(days: readonly SeriesDay[]): number[] {
  return days.flatMap(day => (day.value === null ? [] : [day.value]));
}

/** Mean over the days that have a value, or null when nothing was logged. Gaps are not counted as zeros. */
export function calculateLoggedAverage(days: readonly SeriesDay[]): number | null {
  const values = loggedValues(days);
  return values.length === 0 ? null : values.reduce((sum, value) => sum + value, 0) / values.length;
}

/** The value a full-height bar stands for: a fixed scale, else the goal or the highest day. */
export function calculateSeriesScaleMax(
  days: readonly SeriesDay[],
  goal: number | null,
  fixedMax: number | null,
): number {
  if (fixedMax !== null) {
    return fixedMax;
  }
  return Math.max(goal ?? 0, ...loggedValues(days));
}
