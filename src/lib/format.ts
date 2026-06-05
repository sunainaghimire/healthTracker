import { parseLocalDate } from './date';

export function formatNumber(value: number): string {
  return new Intl.NumberFormat().format(value);
}

/** Formats a `YYYY-MM-DD` day for lists, in the device language, for example "Tue, Jun 2". */
export function formatDayLabel(localDate: string): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(parseLocalDate(localDate));
}

/** Formats a `YYYY-MM-DD` day in full for a screen header, for example "Tuesday, June 2". */
export function formatLongDate(localDate: string): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(parseLocalDate(localDate));
}

/** Formats a UTC ISO timestamp as a local time, following the device's 12 or 24 hour setting. */
export function formatTime(isoTimestamp: string): string {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(
    new Date(isoTimestamp),
  );
}
