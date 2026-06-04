const DATE_PART_LENGTH = 2;

/** Returns the device's calendar day as `YYYY-MM-DD` (not UTC). */
export function toLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(DATE_PART_LENGTH, '0');
  const day = String(date.getDate()).padStart(DATE_PART_LENGTH, '0');
  return `${year}-${month}-${day}`;
}

/** Reads a `YYYY-MM-DD` string as that calendar day at local midnight. */
export function parseLocalDate(localDate: string): Date {
  const [year, month, day] = localDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Moves a `YYYY-MM-DD` day forward or back by whole calendar days (daylight saving safe). */
export function addDaysToLocalDate(localDate: string, days: number): string {
  const date = parseLocalDate(localDate);
  date.setDate(date.getDate() + days);
  return toLocalDateString(date);
}

/**
 * Milliseconds from `now` until the next local midnight. Built from calendar fields,
 * so a 23 or 25 hour day (daylight saving) is handled correctly.
 */
export function msUntilNextLocalMidnight(now: Date): number {
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return nextMidnight.getTime() - now.getTime();
}

export function getDeviceTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
