export type WaterEntry = {
  id: string;
  type: 'water';
  /** Amount in millilitres (canonical unit). */
  value: number;
  /** UTC ISO timestamp. */
  recordedAt: string;
  /** Device calendar day at entry time, `YYYY-MM-DD`. */
  localDate: string;
  /** IANA timezone at entry time. */
  timezone: string;
  source: 'manual';
};

/** Inclusive range of local calendar days, both `YYYY-MM-DD`. */
export type DateRange = {
  startDate: string;
  endDate: string;
};

export type DailyTotal = {
  localDate: string;
  /** Sum of all water entries for the day, in millilitres. */
  totalMl: number;
};

export type WaterAmountValidation =
  | { isValid: true; amountMl: number }
  | { isValid: false; reason: 'out_of_range' };
