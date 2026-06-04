import type { WaterRepository } from '../features/entries/repository';
import type { UnitSystem } from '../lib/units';
import type { DailyTotal, WaterEntry } from '../features/entries/types';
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

/** Validates a database row before it enters the app (no `any`, no blind casts). */
function toWaterEntry(row: SqlRow): WaterEntry {
  if (readString(row, 'source') !== 'manual') {
    throw new DatabaseError('invalid_row', 'Unexpected entry source.');
  }
  return {
    id: readString(row, 'id'),
    type: 'water',
    value: readNumber(row, 'value'),
    recordedAt: readString(row, 'recorded_at'),
    localDate: readString(row, 'local_date'),
    timezone: readString(row, 'timezone'),
    source: 'manual',
  };
}

function toDailyTotal(row: SqlRow): DailyTotal {
  return {
    localDate: readString(row, 'local_date'),
    totalMl: readNumber(row, 'total_ml'),
  };
}

const UNIT_SYSTEM_KEY = 'unitSystem';

function toUnitSystem(row: SqlRow): UnitSystem {
  const value = readString(row, 'value');
  if (value !== 'metric' && value !== 'imperial') {
    throw new DatabaseError('invalid_row', 'Unexpected unit system setting.');
  }
  return value;
}

/** SQLite-backed water storage. `now` is injectable so timestamps are testable. */
export function createSqliteWaterRepository(
  db: Database,
  now: () => Date = () => new Date(),
): WaterRepository {
  return {
    addEntry: async entry => {
      const timestamp = now().toISOString();
      await db.execute(
        `INSERT INTO entries (id, type, value, note, recorded_at, local_date, timezone, source, external_id, created_at, updated_at)
         VALUES (?, 'water', ?, NULL, ?, ?, ?, ?, NULL, ?, ?)
         ON CONFLICT(id) DO NOTHING`,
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

    updateEntryAmount: async (id, amountMl) => {
      await db.execute(
        "UPDATE entries SET value = ?, updated_at = ? WHERE id = ? AND type = 'water'",
        [amountMl, now().toISOString(), id],
      );
    },

    deleteEntry: async id => {
      await db.execute("DELETE FROM entries WHERE id = ? AND type = 'water'", [id]);
    },

    getEntriesForDate: async localDate => {
      const rows = await db.execute(
        `SELECT ${ENTRY_COLUMNS} FROM entries
         WHERE type = 'water' AND local_date = ?
         ORDER BY recorded_at ASC`,
        [localDate],
      );
      return rows.map(toWaterEntry);
    },

    getDailyTotals: async ({ startDate, endDate }) => {
      const rows = await db.execute(
        `SELECT local_date, SUM(value) AS total_ml FROM entries
         WHERE type = 'water' AND local_date BETWEEN ? AND ?
         GROUP BY local_date
         ORDER BY local_date ASC`,
        [startDate, endDate],
      );
      return rows.map(toDailyTotal);
    },

    getGoalMl: async () => {
      const rows = await db.execute("SELECT target FROM goals WHERE type = 'water'");
      return rows.length === 0 ? null : readNumber(rows[0], 'target');
    },

    setGoalMl: async targetMl => {
      await db.execute(
        `INSERT INTO goals (type, target, updated_at) VALUES ('water', ?, ?)
         ON CONFLICT(type) DO UPDATE SET target = excluded.target, updated_at = excluded.updated_at`,
        [targetMl, now().toISOString()],
      );
    },

    getUnitSystem: async () => {
      const rows = await db.execute('SELECT value FROM settings WHERE key = ?', [UNIT_SYSTEM_KEY]);
      return rows.length === 0 ? null : toUnitSystem(rows[0]);
    },

    setUnitSystem: async system => {
      await db.execute(
        `INSERT INTO settings (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        [UNIT_SYSTEM_KEY, system],
      );
    },
  };
}
