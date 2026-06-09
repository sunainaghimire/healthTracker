import type { MoodRepository } from '../features/mood/repository';
import type { MoodEntry, MoodLevel } from '../features/mood/types';
import { keepLastPerDay, LATEST_PER_DAY_SQL, toDailyValue } from './dailyValues';
import { DatabaseError } from './DatabaseError';
import type { Database, SqlRow } from './types';

const ENTRY_COLUMNS = 'id, value, note, recorded_at, local_date, timezone';

function readString(row: SqlRow, column: string): string {
  const value = row[column];
  if (typeof value !== 'string') {
    throw new DatabaseError('invalid_row', `Column "${column}" is not a string.`);
  }
  return value;
}

function readNullableString(row: SqlRow, column: string): string | null {
  const value = row[column];
  if (value === null || value === undefined) {
    return null;
  }
  return readString(row, column);
}

function readMoodLevel(row: SqlRow, column: string): MoodLevel {
  const value = row[column];
  if (value !== 1 && value !== 2 && value !== 3 && value !== 4 && value !== 5) {
    throw new DatabaseError('invalid_row', `Column "${column}" is not a mood level.`);
  }
  return value;
}

/** Validates a database row before it enters the app (no `any`, no blind casts). */
function toMoodEntry(row: SqlRow): MoodEntry {
  return {
    id: readString(row, 'id'),
    type: 'mood',
    value: readMoodLevel(row, 'value'),
    note: readNullableString(row, 'note'),
    recordedAt: readString(row, 'recorded_at'),
    localDate: readString(row, 'local_date'),
    timezone: readString(row, 'timezone'),
    source: 'manual',
  };
}

/** SQLite-backed mood storage. `now` is injectable so timestamps are testable. */
export function createSqliteMoodRepository(
  db: Database,
  now: () => Date = () => new Date(),
): MoodRepository {
  return {
    getEntryForDate: async localDate => {
      const rows = await db.execute(
        `SELECT ${ENTRY_COLUMNS} FROM entries
         WHERE type = 'mood' AND local_date = ?
         ORDER BY recorded_at DESC
         LIMIT 1`,
        [localDate],
      );
      return rows.length === 0 ? null : toMoodEntry(rows[0]);
    },

    saveDayEntry: async entry => {
      const timestamp = now().toISOString();
      await db.transaction(async tx => {
        await tx.execute("DELETE FROM entries WHERE type = 'mood' AND local_date = ?", [
          entry.localDate,
        ]);
        await tx.execute(
          `INSERT INTO entries (id, type, value, note, recorded_at, local_date, timezone, source, external_id, created_at, updated_at)
           VALUES (?, 'mood', ?, ?, ?, ?, ?, 'manual', NULL, ?, ?)`,
          [
            entry.id,
            entry.value,
            entry.note,
            entry.recordedAt,
            entry.localDate,
            entry.timezone,
            timestamp,
            timestamp,
          ],
        );
      });
    },

    getDailyValues: async ({ startDate, endDate }) => {
      const rows = await db.execute(LATEST_PER_DAY_SQL, ['mood', startDate, endDate]);
      return keepLastPerDay(rows.map(toDailyValue));
    },

    deleteEntry: async id => {
      await db.execute("DELETE FROM entries WHERE id = ? AND type = 'mood'", [id]);
    },
  };
}
