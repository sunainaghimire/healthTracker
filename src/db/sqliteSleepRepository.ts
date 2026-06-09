import type { SleepRepository } from '../features/sleep/repository';
import type { SleepEntry, SleepSource } from '../features/sleep/types';
import { toDailyValue } from './dailyValues';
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

function toSource(value: string): SleepSource {
  if (value !== 'manual' && value !== 'healthkit' && value !== 'health_connect') {
    throw new DatabaseError('invalid_row', 'Unexpected entry source.');
  }
  return value;
}

/** Validates a database row before it enters the app (no `any`, no blind casts). */
function toSleepEntry(row: SqlRow): SleepEntry {
  return {
    id: readString(row, 'id'),
    type: 'sleep',
    value: readNumber(row, 'value'),
    recordedAt: readString(row, 'recorded_at'),
    localDate: readString(row, 'local_date'),
    timezone: readString(row, 'timezone'),
    source: toSource(readString(row, 'source')),
  };
}

/** SQLite-backed sleep storage. `now` is injectable so timestamps are testable. */
export function createSqliteSleepRepository(
  db: Database,
  now: () => Date = () => new Date(),
): SleepRepository {
  return {
    getEntriesForDate: async localDate => {
      const rows = await db.execute(
        `SELECT ${ENTRY_COLUMNS} FROM entries
         WHERE type = 'sleep' AND local_date = ?
         ORDER BY recorded_at ASC`,
        [localDate],
      );
      return rows.map(toSleepEntry);
    },

    saveEntry: async entry => {
      const timestamp = now().toISOString();
      await db.execute(
        `INSERT INTO entries (id, type, value, note, recorded_at, local_date, timezone, source, external_id, created_at, updated_at)
         VALUES (?, 'sleep', ?, NULL, ?, ?, ?, ?, NULL, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           value = excluded.value,
           source = excluded.source,
           updated_at = excluded.updated_at`,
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
      const rows = await db.execute(
        `SELECT local_date, SUM(value) AS value FROM entries
         WHERE type = 'sleep' AND local_date BETWEEN ? AND ?
         GROUP BY local_date
         ORDER BY local_date ASC`,
        [startDate, endDate],
      );
      return rows.map(toDailyValue);
    },

    deleteEntry: async id => {
      await db.execute("DELETE FROM entries WHERE id = ? AND type = 'sleep'", [id]);
    },

    getGoal: async () => {
      const rows = await db.execute("SELECT target FROM goals WHERE type = 'sleep'");
      return rows.length === 0 ? null : readNumber(rows[0], 'target');
    },

    setGoal: async minutes => {
      await db.execute(
        `INSERT INTO goals (type, target, updated_at) VALUES ('sleep', ?, ?)
         ON CONFLICT(type) DO UPDATE SET target = excluded.target, updated_at = excluded.updated_at`,
        [minutes, now().toISOString()],
      );
    },
  };
}
