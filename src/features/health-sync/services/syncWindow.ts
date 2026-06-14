import { addDaysToLocalDate, toLocalDateString } from '../../../lib/date';
import type { DayRange } from '../../../lib/series';
import { FIRST_SYNC_DAYS, MIN_SYNC_INTERVAL_MS } from '../constants';

/**
 * The days to read. The first sync reads the last 30 days; later syncs read from the day of the last sync
 * (that day may have changed since) up to today, never further back than 30 days.
 */
export function getSyncRange(now: Date, lastSyncAt: string | null): DayRange {
  const today = toLocalDateString(now);
  const earliest = addDaysToLocalDate(today, -(FIRST_SYNC_DAYS - 1));
  if (lastSyncAt === null) {
    return { startDate: earliest, endDate: today };
  }
  const lastDay = toLocalDateString(new Date(lastSyncAt));
  return { startDate: lastDay < earliest ? earliest : lastDay, endDate: today };
}

/** Whether enough time passed since the last sync for an automatic one. A manual "Sync now" ignores this. */
export function isSyncDue(now: Date, lastSyncAt: string | null): boolean {
  if (lastSyncAt === null) {
    return true;
  }
  const last = Date.parse(lastSyncAt);
  return !Number.isFinite(last) || now.getTime() - last >= MIN_SYNC_INTERVAL_MS;
}
