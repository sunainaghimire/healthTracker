import type { DailyValue } from '../lib/series';
import { DatabaseError } from './DatabaseError';
import type { SqlRow } from './types';

/** Validates a `local_date` and `value` row before it enters the app. */
export function toDailyValue(row: SqlRow): DailyValue {
  const localDate = row.local_date;
  const value = row.value;
  if (typeof localDate !== 'string' || typeof value !== 'number') {
    throw new DatabaseError('invalid_row', 'Unexpected daily value row.');
  }
  return { localDate, value };
}

/** One value per day, using the day's latest entry. Parameters: type, startDate, endDate. */
export const LATEST_PER_DAY_SQL = `SELECT e.local_date AS local_date, e.value AS value, e.recorded_at AS recorded_at
  FROM entries e
  WHERE e.type = ? AND e.local_date BETWEEN ? AND ?
  ORDER BY e.local_date ASC, e.recorded_at ASC`;

/** Keeps the last row of each day, so rows ordered by time give "latest of the day". */
export function keepLastPerDay(rows: readonly DailyValue[]): DailyValue[] {
  const byDate = new Map<string, DailyValue>();
  for (const row of rows) {
    byDate.set(row.localDate, row);
  }
  return [...byDate.values()];
}
