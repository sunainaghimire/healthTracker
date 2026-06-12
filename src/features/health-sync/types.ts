export type HealthSource = 'healthkit' | 'health_connect';

/**
 * Whether reading is possible. HealthKit never says whether read access was granted (Apple hides it
 * on purpose), so `ready` there means the permission question was already asked.
 */
export type HealthAccess = 'unavailable' | 'needs_permission' | 'ready';

/** One day's step total from the health store. */
export type StepsDay = {
  /** `YYYY-MM-DD` in the device's time zone. */
  localDate: string;
  steps: number;
};

/** A stretch of time the person was asleep, as ISO timestamps. Several apps can report overlapping ones. */
export type SleepInterval = {
  start: string;
  end: string;
};

/** One night's sleep after overlaps are merged, ready to store. */
export type SleepSession = {
  /** Stable for the same night, used to avoid importing it twice. */
  externalId: string;
  /** The wake-up date, `YYYY-MM-DD`. */
  localDate: string;
  minutes: number;
  /** UTC ISO timestamp of waking up. */
  endedAt: string;
};

export type ImportResult = {
  imported: number;
  skipped: number;
};

export type SyncStatus = {
  isEnabled: boolean;
  /** UTC ISO timestamp of the last finished sync, or null. */
  lastSyncAt: string | null;
};
