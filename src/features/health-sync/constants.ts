const MS_PER_MINUTE = 60 * 1000;
const MINUTES_PER_HOUR = 60;

/** The first connection imports this many days (the product spec says 30). */
export const FIRST_SYNC_DAYS = 30;
/** Foreground syncs are at most this far apart. */
export const MIN_SYNC_INTERVAL_MS = MINUTES_PER_HOUR * MS_PER_MINUTE;
/** A gap longer than this between asleep stretches starts a new night. */
export const SLEEP_SESSION_GAP_MS = 3 * MINUTES_PER_HOUR * MS_PER_MINUTE;
export const MS_PER_MINUTE_VALUE = MS_PER_MINUTE;
