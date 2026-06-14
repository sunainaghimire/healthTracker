import type { HealthProvider } from '../provider';
import type { HealthSyncRepository } from '../repository';
import type { ImportResult } from '../types';
import { buildSleepSessions, keepValidStepsDays } from './healthSamples';
import { getSyncRange } from './syncWindow';

export type SyncOutcome = {
  steps: ImportResult;
  sleep: ImportResult;
};

/**
 * Reads steps and sleep since the last sync (or the last 30 days on the first one), keeps only valid
 * samples, imports them idempotently and records the time. Throws if reading or storing fails, in which
 * case the last sync time is left alone so the next run tries the same days again.
 */
export async function runHealthSync(
  provider: HealthProvider,
  repository: HealthSyncRepository,
  now: Date = new Date(),
): Promise<SyncOutcome | null> {
  const source = provider.source;
  if (source === null) {
    return null;
  }
  const { lastSyncAt } = await repository.getStatus();
  const range = getSyncRange(now, lastSyncAt);
  const [stepsDays, sleepIntervals] = await Promise.all([
    provider.readSteps(range),
    provider.readSleepIntervals(range),
  ]);
  const steps = await repository.importSteps(source, keepValidStepsDays(stepsDays));
  const sleep = await repository.importSleep(
    source,
    buildSleepSessions(sleepIntervals).filter(session => session.localDate >= range.startDate),
  );
  await repository.setLastSyncAt(now.toISOString());
  return { steps, sleep };
}
