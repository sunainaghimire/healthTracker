import type { WeightRepository } from '../features/weight/repository';
import type { WeightEntry, WeightSource } from '../features/weight/types';
import { keepLastPerDay, LATEST_PER_DAY_SQL, toDailyValue } from './dailyValues';
import { DatabaseError } from './DatabaseError';
import type { Database, SqlRow } from './types';

const ENTRY_COLUMNS = 'id, value, recorded_at, local_date, timezone, source';

function readString(row: SqlRow, column: string): string {
  const value = row[column];
  if (typeof value !== 'string') {
    throw new DatabaseError('invalid_row', `Column "${column}" is not a string.`);
  }
  return value;
}

function readNumber(row: SqlRow, column: string): number {
  const value = row[column];
  if (typeof value !== 'number') {
    throw new DatabaseError('invalid_row', `Column "${column}" is not a number.`);
  }
  return value;
}

function toSource(value: string): WeightSource {
  if (value !== 'manual' && value !== 'healthkit' && value !== 'health_connect') {
    throw new DatabaseError('invalid_row', 'Unexpected entry source.');
  }
  return value;
}

/** Validates a database row before it enters the app (no `any`, no blind casts). */
function toWeightEntry(row: SqlRow): WeightEntry {
  return {
    id: readString(row, 'id'),
    type: 'weight',
    value: readNumber(row, 'value'),
    recordedAt: readString(row, 'recorded_at'),
    localDate: readString(row, 'local_date'),
    timezone: readString(row, 'timezone'),
    source: toSource(readString(row, 'source')),
  };
}

/** SQLite-backed weight storage (kilograms). `now` is injectable so timestamps are testable. */
export function createSqliteWeightRepository(
  db: Database,
  now: () => Date = () => new Date(),
): WeightRepository {
  return {
    getRecentEntries: async limit => {
      const rows = await db.execute(
        `SELECT ${ENTRY_COLUMNS} FROM entries
         WHERE type = 'weight'
         ORDER BY recorded_at DESC
         LIMIT ?`,
        [limit],
      );
      return rows.map(toWeightEntry);
    },

    saveEntry: async entry => {
      const timestamp = now().toISOString();
      await db.execute(
        `INSERT INTO entries (id, type, value, note, recorded_at, local_date, timezone, source, external_id, created_at, updated_at)
         VALUES (?, 'weight', ?, NULL, ?, ?, ?, ?, NULL, ?, ?)
         ON CONFLICT(id) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
        [
          entry.id,
          entry.value,
          entry.recordedAt,
          entry.localDate,
          entry.timezone,
          entry.source,
          timestamp,
          timestamp,
        ],
      );
    },

    getDailyValues: async ({ startDate, endDate }) => {
      const rows = await db.execute(LATEST_PER_DAY_SQL, ['weight', startDate, endDate]);
      return keepLastPerDay(rows.map(toDailyValue));
    },

    deleteEntry: async id => {
      await db.execute("DELETE FROM entries WHERE id = ? AND type = 'weight'", [id]);
    },
  };
}
