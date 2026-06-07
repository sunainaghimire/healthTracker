export type WeightSource = 'manual' | 'healthkit' | 'health_connect';

/** One weight reading. The value is always kilograms, whatever unit the user sees. */
export type WeightEntry = {
  id: string;
  type: 'weight';
  /** Weight in kilograms (the canonical stored unit). */
  value: number;
  /** UTC ISO timestamp. */
  recordedAt: string;
  /** Device calendar day the reading belongs to, `YYYY-MM-DD`. */
  localDate: string;
  /** IANA timezone when the reading was recorded. */
  timezone: string;
  source: WeightSource;
};

export type WeightValidation =
  | { isValid: true; kilograms: number }
  | { isValid: false; reason: 'out_of_range' };
