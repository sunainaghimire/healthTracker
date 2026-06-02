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
