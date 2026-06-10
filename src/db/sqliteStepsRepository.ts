import type { StepsRepository } from '../features/steps/repository';
import type { StepsEntry, StepsSource } from '../features/steps/types';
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

function toSource(value: string): StepsSource {
  if (value !== 'manual' && value !== 'healthkit' && value !== 'health_connect') {
    throw new DatabaseError('invalid_row', 'Unexpected entry source.');
  }
  return value;
}

/** Validates a database row before it enters the app (no `any`, no blind casts). */
function toStepsEntry(row: SqlRow): StepsEntry {
  return {
    id: readString(row, 'id'),
    type: 'steps',
    value: readNumber(row, 'value'),
    recordedAt: readString(row, 'recorded_at'),
    localDate: readString(row, 'local_date'),
    timezone: readString(row, 'timezone'),
    source: toSource(readString(row, 'source')),
  };
}

/** SQLite-backed steps storage. `now` is injectable so timestamps are testable. */
export function createSqliteStepsRepository(
  db: Database,
  now: () => Date = () => new Date(),
): StepsRepository {
  return {
    getEntryForDate: async localDate => {
      const rows = await db.execute(
        `SELECT ${ENTRY_COLUMNS} FROM entries
         WHERE type = 'steps' AND local_date = ?
         ORDER BY (source = 'manual') DESC, recorded_at DESC
         LIMIT 1`,
        [localDate],
      );
      return rows.length === 0 ? null : toStepsEntry(rows[0]);
    },

    saveDayEntry: async entry => {
      const timestamp = now().toISOString();
      await db.transaction(async tx => {
        await tx.execute("DELETE FROM entries WHERE type = 'steps' AND local_date = ?", [
          entry.localDate,
        ]);
        await tx.execute(
          `INSERT INTO entries (id, type, value, note, recorded_at, local_date, timezone, source, external_id, created_at, updated_at)
           VALUES (?, 'steps', ?, NULL, ?, ?, ?, ?, NULL, ?, ?)`,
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
      });
    },

    getDailyValues: async ({ startDate, endDate }) => {
      const rows = await db.execute(
        `SELECT local_date, MAX(value) AS value FROM entries
         WHERE type = 'steps' AND local_date BETWEEN ? AND ?
         GROUP BY local_date
         ORDER BY local_date ASC`,
        [startDate, endDate],
      );
      return rows.map(toDailyValue);
    },

    deleteEntry: async id => {
      await db.execute("DELETE FROM entries WHERE id = ? AND type = 'steps'", [id]);
    },

    getGoal: async () => {
      const rows = await db.execute("SELECT target FROM goals WHERE type = 'steps'");
      return rows.length === 0 ? null : readNumber(rows[0], 'target');
    },

    setGoal: async steps => {
      await db.execute(
        `INSERT INTO goals (type, target, updated_at) VALUES ('steps', ?, ?)
         ON CONFLICT(type) DO UPDATE SET target = excluded.target, updated_at = excluded.updated_at`,
        [steps, now().toISOString()],
      );
    },
  };
}
