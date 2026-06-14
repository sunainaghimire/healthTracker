import { addDaysToLocalDate } from '../../../lib/date';
import type { DayRange } from '../../../lib/series';
import type { HealthProvider } from '../provider';
import type { SleepInterval, StepsDay } from '../types';

type HealthConnect = typeof import('react-native-health-connect');

/** The sleep stages that mean asleep (sleeping, light, deep, REM). Awake, out of bed and unknown do not. */
const ASLEEP_STAGES: readonly number[] = [2, 4, 5, 6];
const SDK_AVAILABLE = 3;

/** The native module is loaded on first use, so importing this file never touches it (tests, iOS). */
let loaded: Promise<HealthConnect> | null = null;
function loadHealthConnect(): Promise<HealthConnect> {
  loaded ??= import('react-native-health-connect');
  return loaded;
}

function localDayStart(localDate: string): Date {
  const [year, month, day] = localDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function daysIn({ startDate, endDate }: DayRange): string[] {
  const days: string[] = [];
  for (let day = startDate; day <= endDate; day = addDaysToLocalDate(day, 1)) {
    days.push(day);
  }
  return days;
}

async function isReady(healthConnect: HealthConnect): Promise<boolean> {
  return (
    (await healthConnect.getSdkStatus()) === SDK_AVAILABLE && (await healthConnect.initialize())
  );
}

/** Health Connect on Android, read-only. */
export function createHealthConnectProvider(): HealthProvider {
  return {
    source: 'health_connect',

    getAccess: async () => {
      const healthConnect = await loadHealthConnect();
      if (!(await isReady(healthConnect))) {
        return 'unavailable';
      }
      const granted = await healthConnect.getGrantedPermissions();
      const hasSteps = granted.some(p => p.accessType === 'read' && p.recordType === 'Steps');
      const hasSleep = granted.some(p => p.accessType === 'read' && p.recordType === 'SleepSession');
      return hasSteps && hasSleep ? 'ready' : 'needs_permission';
    },

    requestAccess: async () => {
      const healthConnect = await loadHealthConnect();
      if (!(await isReady(healthConnect))) {
        return false;
      }
      const granted = await healthConnect.requestPermission([
        { accessType: 'read', recordType: 'Steps' },
        { accessType: 'read', recordType: 'SleepSession' },
      ]);
      return granted.some(p => p.recordType === 'Steps') && granted.some(p => p.recordType === 'SleepSession');
    },

    // Health Connect sums steps itself and removes overlaps between apps, so one aggregate per day is used.
    readSteps: async (range): Promise<StepsDay[]> => {
      const healthConnect = await loadHealthConnect();
      const results: StepsDay[] = [];
      for (const localDate of daysIn(range)) {
        const start = localDayStart(localDate);
        const end = localDayStart(addDaysToLocalDate(localDate, 1));
        const total = await healthConnect.aggregateRecord({
          recordType: 'Steps',
          timeRangeFilter: {
            operator: 'between',
            startTime: start.toISOString(),
            endTime: end.toISOString(),
          },
        });
        results.push({ localDate, steps: total.COUNT_TOTAL });
      }
      return results;
    },

    readSleepIntervals: async ({ startDate, endDate }): Promise<SleepInterval[]> => {
      const healthConnect = await loadHealthConnect();
      // Start a day early so a night that began the evening before the range is not cut in half.
      const start = localDayStart(addDaysToLocalDate(startDate, -1));
      const end = localDayStart(addDaysToLocalDate(endDate, 1));
      const { records } = await healthConnect.readRecords('SleepSession', {
        timeRangeFilter: {
          operator: 'between',
          startTime: start.toISOString(),
          endTime: end.toISOString(),
        },
      });
      return records.flatMap(record => {
        const stages = record.stages ?? [];
        // Without stages the whole session counts; with stages only the asleep ones do.
        return stages.length === 0
          ? [{ start: record.startTime, end: record.endTime }]
          : stages
              .filter(stage => ASLEEP_STAGES.includes(stage.stage))
              .map(stage => ({ start: stage.startTime, end: stage.endTime }));
      });
    },
  };
}
