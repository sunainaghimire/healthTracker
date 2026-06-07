import { formatNumber } from '../../../lib/format';
import {
  MINUTES_PER_HOUR,
  SLEEP_GOAL_MAX_MINUTES,
  SLEEP_GOAL_MIN_MINUTES,
  SLEEP_MAX_MINUTES,
  SLEEP_MIN_MINUTES,
} from '../constants';
import { sleepStrings } from '../strings';
import type { SleepSource } from '../types';

const MAX_MINUTES_PART = MINUTES_PER_HOUR - 1;

function splitMinutes(totalMinutes: number): { hours: number; minutes: number } {
  return {
    hours: Math.floor(totalMinutes / MINUTES_PER_HOUR),
    minutes: totalMinutes % MINUTES_PER_HOUR,
  };
}

/** For example "7h 30m". Real value, never capped. */
export function formatSleepDuration(totalMinutes: number): string {
  const { hours, minutes } = splitMinutes(totalMinutes);
  if (hours === 0) {
    return sleepStrings.durationMinutesOnlyShort(formatNumber(minutes));
  }
  if (minutes === 0) {
    return sleepStrings.durationHoursOnlyShort(formatNumber(hours));
  }
  return sleepStrings.durationShort(formatNumber(hours), formatNumber(minutes));
}

/** For example "7 hours 30 minutes", for screen readers. */
export function formatSleepDurationSpoken(totalMinutes: number): string {
  const { hours, minutes } = splitMinutes(totalMinutes);
  return sleepStrings.durationSpoken(hours, minutes);
}

export type DurationInputTexts = { hours: string; minutes: string };

/** Splits stored minutes into the two text fields of the dialog. */
export function toDurationInputTexts(totalMinutes: number | null): DurationInputTexts {
  if (totalMinutes === null) {
    return { hours: '', minutes: '' };
  }
  const { hours, minutes } = splitMinutes(totalMinutes);
  return { hours: String(hours), minutes: String(minutes) };
}

function parseWholeNumber(text: string): number | null {
  const trimmed = text.trim();
  if (trimmed === '') {
    return 0;
  }
  return /^\d+$/.test(trimmed) ? Number(trimmed) : null;
}

/**
 * Reads the hours and minutes fields as total minutes, or null if either is not a whole
 * number, minutes are above 59, or both are empty. An empty field counts as zero.
 */
export function parseDurationInput(hoursText: string, minutesText: string): number | null {
  const hours = parseWholeNumber(hoursText);
  const minutes = parseWholeNumber(minutesText);
  const isBlank = hoursText.trim() === '' && minutesText.trim() === '';
  if (hours === null || minutes === null || isBlank || minutes > MAX_MINUTES_PART) {
    return null;
  }
  return hours * MINUTES_PER_HOUR + minutes;
}

export function getInvalidSleepMessage(): string {
  return sleepStrings.invalidBetween(
    formatSleepDuration(SLEEP_MIN_MINUTES),
    formatSleepDuration(SLEEP_MAX_MINUTES),
  );
}

export function getInvalidSleepGoalMessage(): string {
  return sleepStrings.invalidGoalBetween(
    formatSleepDuration(SLEEP_GOAL_MIN_MINUTES),
    formatSleepDuration(SLEEP_GOAL_MAX_MINUTES),
  );
}

/** Label for an imported session, or null for manual entries. */
export function getSleepSourceLabel(source: SleepSource): string | null {
  switch (source) {
    case 'healthkit':
      return sleepStrings.sourceHealthKit;
    case 'health_connect':
      return sleepStrings.sourceHealthConnect;
    default:
      return null;
  }
}
