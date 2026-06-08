/** A mood on the 5-point scale, 1 to 5. */
export type MoodLevel = 1 | 2 | 3 | 4 | 5;

/** The one mood recorded for a local day. */
export type MoodEntry = {
  id: string;
  type: 'mood';
  /** Position on the scale, 1 to 5. */
  value: MoodLevel;
  /** Optional private note. Never logged or analyzed. */
  note: string | null;
  /** UTC ISO timestamp. */
  recordedAt: string;
  /** Device calendar day the mood belongs to, `YYYY-MM-DD`. */
  localDate: string;
  /** IANA timezone when the mood was recorded. */
  timezone: string;
  source: 'manual';
};

export type MoodValidation =
  | { isValid: true; mood: MoodLevel; note: string | null }
  | { isValid: false; reason: 'mood_out_of_range' | 'note_too_long' };
