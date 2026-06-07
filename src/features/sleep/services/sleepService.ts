import { getDeviceTimezone } from '../../../lib/date';
import { createClientId } from '../../../lib/id';
import {
  SLEEP_GOAL_MAX_MINUTES,
  SLEEP_GOAL_MIN_MINUTES,
  SLEEP_MAX_MINUTES,
  SLEEP_MIN_MINUTES,
} from '../constants';
import type { SleepEntry, SleepValidation } from '../types';

function validateWithin(minutes: number, min: number, max: number): SleepValidation {
  if (!Number.isInteger(minutes) || minutes < min || minutes > max) {
    return { isValid: false, reason: 'out_of_range' };
  }
  return { isValid: true, minutes };
}

/** One session: a whole number of minutes from 15 to 1,440. */
export function validateSleep(minutes: number): SleepValidation {
  return validateWithin(minutes, SLEEP_MIN_MINUTES, SLEEP_MAX_MINUTES);
}

export function validateSleepGoal(minutes: number): SleepValidation {
  return validateWithin(minutes, SLEEP_GOAL_MIN_MINUTES, SLEEP_GOAL_MAX_MINUTES);
}

/**
 * Builds a manual session. `wakeDate` is the day the sleep ended on, which is the day it
 * counts for. Editing keeps the existing entry's id, wake time and day.
 */
export function createManualSleepEntry(
  minutes: number,
  wakeDate: string,
  now: Date,
  existing?: SleepEntry,
): SleepEntry {
  return {
    id: existing?.id ?? createClientId(now),
    type: 'sleep',
    value: minutes,
    recordedAt: existing?.recordedAt ?? now.toISOString(),
    localDate: existing?.localDate ?? wakeDate,
    timezone: existing?.timezone ?? getDeviceTimezone(),
    source: 'manual',
  };
}

/** Sessions on a day sum, including naps. */
export function sumSleepMinutes(entries: readonly SleepEntry[]): number {
  return entries.reduce((total, entry) => total + entry.value, 0);
}

/** Oldest wake time first. */
export function sortSleepEntries(entries: readonly SleepEntry[]): SleepEntry[] {
  return [...entries].sort((a, b) => a.recordedAt.localeCompare(b.recordedAt));
}
