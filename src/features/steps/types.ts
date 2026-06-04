export type StepsSource = 'manual' | 'healthkit' | 'health_connect';

/** The one step total recorded for a local day. */
export type StepsEntry = {
  id: string;
  type: 'steps';
  /** Step count for the whole day. */
  value: number;
  /** UTC ISO timestamp. */
  recordedAt: string;
  /** Device calendar day the total belongs to, `YYYY-MM-DD`. */
  localDate: string;
  /** IANA timezone when the total was recorded. */
  timezone: string;
  source: StepsSource;
};

export type StepsValidation =
  | { isValid: true; steps: number }
  | { isValid: false; reason: 'out_of_range' };
