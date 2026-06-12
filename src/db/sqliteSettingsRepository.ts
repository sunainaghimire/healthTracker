import type { SettingsRepository } from '../features/settings/repository';
import type {
  DataSnapshot,
  ExportEntry,
  ExportGoal,
  ExportSetting,
} from '../features/settings/types';
import type { ThemePreference } from '../theme/ThemePreferenceContext';
import { DatabaseError } from './DatabaseError';
import type { Database, SqlRow } from './types';

const THEME_KEY = 'theme';
const ONBOARDING_KEY = 'onboardingCompleted';
const REMINDERS_KEY = 'reminderConfig';

function readString(row: SqlRow, column: string): string {
  const value = row[column];
  if (typeof value !== 'string') {
    throw new DatabaseError('invalid_row', `Column "${column}" is not a string.`);
  }
  return value;
}

function readNullableString(row: SqlRow, column: string): string | null {
  return row[column] === null ? null : readString(row, column);
}

function readNumber(row: SqlRow, column: string): number {
  const value = row[column];
  if (typeof value !== 'number') {
    throw new DatabaseError('invalid_row', `Column "${column}" is not a number.`);
  }
  return value;
}

function toThemePreference(row: SqlRow): ThemePreference {
  const value = readString(row, 'value');
  if (value !== 'system' && value !== 'light' && value !== 'dark') {
    throw new DatabaseError('invalid_row', 'Unexpected theme setting.');
  }
  return value;
}

function toExportEntry(row: SqlRow): ExportEntry {
  return {
    id: readString(row, 'id'),
    type: readString(row, 'type'),
    value: readNumber(row, 'value'),
    note: readNullableString(row, 'note'),
    recordedAt: readString(row, 'recorded_at'),
    localDate: readString(row, 'local_date'),
    timezone: readString(row, 'timezone'),
    source: readString(row, 'source'),
    externalId: readNullableString(row, 'external_id'),
    createdAt: readString(row, 'created_at'),
    updatedAt: readString(row, 'updated_at'),
  };
}

function toExportGoal(row: SqlRow): ExportGoal {
  return {
    type: readString(row, 'type'),
    target: readNumber(row, 'target'),
    updatedAt: readString(row, 'updated_at'),
  };
}

function toExportSetting(row: SqlRow): ExportSetting {
  return { key: readString(row, 'key'), value: readString(row, 'value') };
}

/** SQLite-backed settings, export and delete-all. */
export function createSqliteSettingsRepository(db: Database): SettingsRepository {
  return {
    getThemePreference: async () => {
      const rows = await db.execute('SELECT value FROM settings WHERE key = ?', [THEME_KEY]);
      return rows.length === 0 ? null : toThemePreference(rows[0]);
    },

    setThemePreference: async preference => {
      await db.execute(
        `INSERT INTO settings (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        [THEME_KEY, preference],
      );
    },

    getOnboardingCompleted: async () => {
      const rows = await db.execute('SELECT value FROM settings WHERE key = ?', [
        ONBOARDING_KEY,
      ]);
      return rows.length > 0 && readString(rows[0], 'value') === 'true';
    },

    setOnboardingCompleted: async () => {
      await db.execute(
        `INSERT INTO settings (key, value) VALUES (?, 'true')
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        [ONBOARDING_KEY],
      );
    },

    getReminderConfigJson: async () => {
      const rows = await db.execute('SELECT value FROM settings WHERE key = ?', [REMINDERS_KEY]);
      return rows.length === 0 ? null : readString(rows[0], 'value');
    },

    setReminderConfigJson: async json => {
      await db.execute(
        `INSERT INTO settings (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        [REMINDERS_KEY, json],
      );
    },

    exportAll: async (): Promise<DataSnapshot> => {
      const [entries, goals, settings] = await Promise.all([
        db.execute('SELECT * FROM entries ORDER BY local_date ASC, recorded_at ASC'),
        db.execute('SELECT * FROM goals ORDER BY type ASC'),
        db.execute('SELECT * FROM settings ORDER BY key ASC'),
      ]);
      return {
        entries: entries.map(toExportEntry),
        goals: goals.map(toExportGoal),
        settings: settings.map(toExportSetting),
      };
    },

    deleteAll: async () => {
      await db.transaction(async tx => {
        await tx.execute('DELETE FROM entries');
        await tx.execute('DELETE FROM goals');
        await tx.execute('DELETE FROM settings');
      });
    },
  };
}
