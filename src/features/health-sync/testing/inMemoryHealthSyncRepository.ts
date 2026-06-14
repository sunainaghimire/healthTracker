import type { HealthSyncRepository } from '../repository';
import type { HealthSource, ImportResult, SyncStatus } from '../types';

export type InMemoryHealthSyncRepository = HealthSyncRepository & {
  /** What was imported so far, keyed by source and external id, for assertions. */
  readonly imported: ReadonlyMap<string, number>;
  /** Days (`type:YYYY-MM-DD`) the test marks as manually entered, so imports skip them. */
  manualDays: Set<string>;
};

/** Test double for HealthSyncRepository. */
export function createInMemoryHealthSyncRepository(
  initial: Partial<SyncStatus> = {},
): InMemoryHealthSyncRepository {
  let status: SyncStatus = { isEnabled: initial.isEnabled ?? false, lastSyncAt: initial.lastSyncAt ?? null };
  const imported = new Map<string, number>();
  const manualDays = new Set<string>();

  const importAll = (
    type: string,
    source: HealthSource,
    items: readonly { externalId: string; localDate: string; value: number }[],
  ): ImportResult => {
    const result: ImportResult = { imported: 0, skipped: 0 };
    for (const item of items) {
      if (manualDays.has(`${type}:${item.localDate}`)) {
        result.skipped += 1;
      } else {
        imported.set(`${source}:${item.externalId}`, item.value);
        result.imported += 1;
      }
    }
    return result;
  };

  return {
    imported,
    manualDays,
    getStatus: async () => status,
    setEnabled: async isEnabled => {
      status = { ...status, isEnabled };
    },
    setLastSyncAt: async isoTimestamp => {
      status = { ...status, lastSyncAt: isoTimestamp };
    },
    importSteps: async (source, days) =>
      importAll(
        'steps',
        source,
        days.map(day => ({ externalId: `steps-${day.localDate}`, localDate: day.localDate, value: day.steps })),
      ),
    importSleep: async (source, sessions) =>
      importAll(
        'sleep',
        source,
        sessions.map(session => ({
          externalId: session.externalId,
          localDate: session.localDate,
          value: session.minutes,
        })),
      ),
  };
}
