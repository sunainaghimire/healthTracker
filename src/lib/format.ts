export function formatNumber(value: number): string {
  return new Intl.NumberFormat().format(value);
}

/** Formats a UTC ISO timestamp as a local time, following the device's 12 or 24 hour setting. */
export function formatTime(isoTimestamp: string): string {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(
    new Date(isoTimestamp),
  );
}
