export type SleepSource = 'manual' | 'healthkit' | 'health_connect';

/**
 * One sleep session. A day can have several (a night plus naps); they sum.
 * A session belongs to the local day it ended on (the wake-up date).
 */
export type SleepEntry = {
  id: string;
  type: 'sleep';
  /** Length of the session in minutes. */
  value: number;
  /** UTC ISO timestamp of the wake time (when the session was logged). */
  recordedAt: string;
  /** Device calendar day of the wake-up, `YYYY-MM-DD`. */
  localDate: string;
  /** IANA timezone when the session was recorded. */
  timezone: string;
  source: SleepSource;
};

export type SleepValidation =
  | { isValid: true; minutes: number }
  | { isValid: false; reason: 'out_of_range' };
