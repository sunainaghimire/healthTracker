export type HistoryPeriod = 'week' | 'month';

/** Rolling windows ending today, so no week-start setting is needed. */
export const HISTORY_PERIOD_DAYS: Record<HistoryPeriod, number> = {
  week: 7,
  month: 30,
};

export type HistoryDay = {
  /** `YYYY-MM-DD`. */
  localDate: string;
  /** Total water for the day in millilitres; 0 when nothing was logged. */
  totalMl: number;
};

/** The metrics History can show. Water keeps its own richer view; the rest share the series view. */
export type HistoryMetric = 'water' | 'steps' | 'sleep' | 'weight' | 'mood';

export const HISTORY_METRICS: readonly HistoryMetric[] = ['water', 'steps', 'sleep', 'weight', 'mood'];

/** One day of a non-water metric. `value` is null when nothing was logged (a gap, not a zero). */
export type SeriesDay = {
  /** `YYYY-MM-DD`. */
  localDate: string;
  value: number | null;
};
