import type { ReminderConfig, Weekday } from './types';

/** From the product spec. Counted across all reminder types for one day. */
export const MAX_REMINDERS_PER_DAY = 8;

export const LAST_HOUR = 23;
export const MIN_INTERVAL_HOURS = 1;
export const MAX_INTERVAL_HOURS = 12;

export const ALL_WEEKDAYS: readonly Weekday[] = [2, 3, 4, 5, 6, 7, 1];

/**
 * Everything is off until the user turns it on. The times are starting suggestions, not advice: the product
 * spec gives no defaults, so these are placeholders to confirm.
 */
export const DEFAULT_REMINDER_CONFIG: ReminderConfig = {
  water: { isEnabled: false, startHour: 9, endHour: 20, intervalHours: 2 },
  weighIn: { isEnabled: false, weekdays: [2], hour: 8 },
  bedtime: { isEnabled: false, hour: 22 },
};
