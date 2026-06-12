import {
  LAST_HOUR,
  MAX_INTERVAL_HOURS,
  MAX_REMINDERS_PER_DAY,
  MIN_INTERVAL_HOURS,
} from '../constants';
import type { ReminderConfig, ScheduledReminder, Weekday, WaterReminderConfig } from '../types';

function isHour(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value <= LAST_HOUR;
}

/** Whether the water settings make sense: an end after the start, and a sane interval. */
export function isValidWaterConfig(water: WaterReminderConfig): boolean {
  return (
    isHour(water.startHour) &&
    isHour(water.endHour) &&
    water.endHour > water.startHour &&
    Number.isInteger(water.intervalHours) &&
    water.intervalHours >= MIN_INTERVAL_HOURS &&
    water.intervalHours <= MAX_INTERVAL_HOURS
  );
}

/** The hours water reminders fire: the start hour, then every interval while still before the end hour (inclusive). */
export function buildWaterHours(water: WaterReminderConfig): number[] {
  if (!isValidWaterConfig(water)) {
    return [];
  }
  const hours: number[] = [];
  for (let hour = water.startHour; hour <= water.endHour; hour += water.intervalHours) {
    hours.push(hour);
  }
  return hours;
}

/** How many reminders the other types add on their busiest day. */
function countNonWaterOnBusiestDay(config: ReminderConfig): number {
  const bedtime = config.bedtime.isEnabled ? 1 : 0;
  const weighIn = config.weighIn.isEnabled && config.weighIn.weekdays.length > 0 ? 1 : 0;
  return bedtime + weighIn;
}

export type WaterCapResult = {
  hours: number[];
  /** True when some water reminders were dropped to stay within the daily limit. */
  wasCapped: boolean;
};

/** Water hours that fit the daily limit once the other types are counted. Earlier hours are kept. */
export function capWaterHours(config: ReminderConfig): WaterCapResult {
  const hours = config.water.isEnabled ? buildWaterHours(config.water) : [];
  const room = Math.max(MAX_REMINDERS_PER_DAY - countNonWaterOnBusiestDay(config), 0);
  return { hours: hours.slice(0, room), wasCapped: hours.length > room };
}

function uniqueWeekdays(weekdays: readonly Weekday[]): Weekday[] {
  return [...new Set(weekdays)];
}

/** Every notification to schedule for the config, with stable ids. Never more than 8 on one day. */
export function buildSchedule(config: ReminderConfig): ScheduledReminder[] {
  const reminders: ScheduledReminder[] = capWaterHours(config).hours.map(hour => ({
    id: `water-${hour}`,
    kind: 'water',
    hour,
    minute: 0,
  }));

  if (config.weighIn.isEnabled && isHour(config.weighIn.hour)) {
    uniqueWeekdays(config.weighIn.weekdays).forEach(weekday =>
      reminders.push({
        id: `weighIn-${weekday}`,
        kind: 'weighIn',
        hour: config.weighIn.hour,
        minute: 0,
        weekday,
      }),
    );
  }

  if (config.bedtime.isEnabled && isHour(config.bedtime.hour)) {
    reminders.push({ id: 'bedtime', kind: 'bedtime', hour: config.bedtime.hour, minute: 0 });
  }
  return reminders;
}

/**
 * Reads a saved config back, falling back to `fallback` for anything missing or the wrong type, so a
 * damaged value can never schedule something unexpected.
 */
export function parseReminderConfig(json: string | null, fallback: ReminderConfig): ReminderConfig {
  if (json === null) {
    return fallback;
  }
  try {
    const data: unknown = JSON.parse(json);
    if (typeof data !== 'object' || data === null) {
      return fallback;
    }
    const candidate = data as Partial<ReminderConfig>;
    const water = { ...fallback.water, ...candidate.water };
    const weighIn = { ...fallback.weighIn, ...candidate.weighIn };
    const bedtime = { ...fallback.bedtime, ...candidate.bedtime };
    const isShapeValid =
      typeof water.isEnabled === 'boolean' &&
      typeof weighIn.isEnabled === 'boolean' &&
      typeof bedtime.isEnabled === 'boolean' &&
      Array.isArray(weighIn.weekdays) &&
      weighIn.weekdays.every(day => Number.isInteger(day) && day >= 1 && day <= 7) &&
      isHour(weighIn.hour) &&
      isHour(bedtime.hour) &&
      isValidWaterConfig(water);
    return isShapeValid ? { water, weighIn, bedtime } : fallback;
  } catch {
    return fallback;
  }
}
