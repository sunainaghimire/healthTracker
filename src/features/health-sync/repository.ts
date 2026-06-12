import type { HealthSource, ImportResult, SleepSession, StepsDay, SyncStatus } from './types';

/**
 * Storage for the health sync: whether it is connected, when it last ran, and the idempotent import.
 * Imports are unique on (source, external id), so running the same import twice changes nothing, and a
 * day the user entered or edited by hand is never overwritten.
 */
export interface HealthSyncRepository {
  getStatus(): Promise<SyncStatus>;
  setEnabled(isEnabled: boolean): Promise<void>;
  setLastSyncAt(isoTimestamp: string): Promise<void>;
  /** Stores each day's total unless that day already has a manual total. */
  importSteps(source: HealthSource, days: readonly StepsDay[]): Promise<ImportResult>;
  /** Stores each night unless that day already has a manually logged session. */
  importSleep(source: HealthSource, sessions: readonly SleepSession[]): Promise<ImportResult>;
}
