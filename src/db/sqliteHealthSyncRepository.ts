import { getDeviceTimezone } from '../lib/date';
import type { HealthSyncRepository } from '../features/health-sync/repository';
import type {
  HealthSource,
  ImportResult,
  SleepSession,
  StepsDay,
} from '../features/health-sync/types';
import { DatabaseError } from './DatabaseError';
import type { Database, SqlExecutor } from './types';

const ENABLED_KEY = 'healthSyncEnabled';
const LAST_SYNC_KEY = 'lastSyncAt';

const UPSERT_ENTRY = `INSERT INTO entries (id, type, value, note, recorded_at, local_date, timezone, source, external_id, created_at, updated_at)
  VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(source, external_id) WHERE external_id IS NOT NULL DO UPDATE SET
    value = excluded.value, recorded_at = excluded.recorded_at, updated_at = excluded.updated_at`;

async function setSetting(db: SqlExecutor, key: string, value: string): Promise<void> {
  await db.execute(
    `INSERT INTO settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    [key, value],
  );
}

/** True when that day already has an entry the user typed in (imports never replace those). */
async function hasManualEntry(db: SqlExecutor, type: string, localDate: string): Promise<boolean> {
  const rows = await db.execute(
    "SELECT 1 AS found FROM entries WHERE type = ? AND local_date = ? AND source = 'manual' LIMIT 1",
    [type, localDate],
  );
  return rows.length > 0;
}

/** SQLite-backed health sync storage. `now` is injectable so timestamps are testable. */
export function createSqliteHealthSyncRepository(
  db: Database,
  now: () => Date = () => new Date(),
): HealthSyncRepository {
  return {
    getStatus: async () => {
      const rows = await db.execute('SELECT key, value FROM settings WHERE key IN (?, ?)', [
        ENABLED_KEY,
        LAST_SYNC_KEY,
      ]);
      const values = new Map<string, string>();
      for (const row of rows) {
        if (typeof row.key !== 'string' || typeof row.value !== 'string') {
          throw new DatabaseError('invalid_row', 'Unexpected sync setting.');
        }
        values.set(row.key, row.value);
      }
      return {
        isEnabled: values.get(ENABLED_KEY) === 'true',
        lastSyncAt: values.get(LAST_SYNC_KEY) ?? null,
      };
    },

    setEnabled: async isEnabled => setSetting(db, ENABLED_KEY, isEnabled ? 'true' : 'false'),

    setLastSyncAt: async isoTimestamp => setSetting(db, LAST_SYNC_KEY, isoTimestamp),

    importSteps: async (source: HealthSource, days: readonly StepsDay[]): Promise<ImportResult> => {
      const result: ImportResult = { imported: 0, skipped: 0 };
      const timestamp = now().toISOString();
      const timezone = getDeviceTimezone();
      await db.transaction(async tx => {
        for (const day of days) {
          if (await hasManualEntry(tx, 'steps', day.localDate)) {
            result.skipped += 1;
            continue;
          }
          const externalId = `steps-${day.localDate}`;
          await tx.execute(UPSERT_ENTRY, [
            `hs-${source}-${externalId}`,
            'steps',
            day.steps,
            timestamp,
            day.localDate,
            timezone,
            source,
            externalId,
            timestamp,
            timestamp,
          ]);
          result.imported += 1;
        }
      });
      return result;
    },

    importSleep: async (
      source: HealthSource,
      sessions: readonly SleepSession[],
    ): Promise<ImportResult> => {
      const result: ImportResult = { imported: 0, skipped: 0 };
      const timestamp = now().toISOString();
      const timezone = getDeviceTimezone();
      await db.transaction(async tx => {
        for (const session of sessions) {
          if (await hasManualEntry(tx, 'sleep', session.localDate)) {
            result.skipped += 1;
            continue;
          }
          await tx.execute(UPSERT_ENTRY, [
            `hs-${source}-${session.externalId}`,
            'sleep',
            session.minutes,
            session.endedAt,
            session.localDate,
            timezone,
            source,
            session.externalId,
            timestamp,
            timestamp,
          ]);
          result.imported += 1;
        }
      });
      return result;
    },
  };
}
