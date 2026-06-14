import { toLocalDateString } from '../../../lib/date';
import type { HealthProvider } from '../provider';
import type { SleepInterval, StepsDay } from '../types';

type HealthKit = typeof import('@kingstinct/react-native-healthkit');

const STEPS = 'HKQuantityTypeIdentifierStepCount';
const SLEEP = 'HKCategoryTypeIdentifierSleepAnalysis';
const READ_TYPES = [STEPS, SLEEP] as const;
/** HKCategoryValueSleepAnalysis values that mean asleep: unspecified, core, deep and REM. In bed (0) and awake (2) do not count. */
const ASLEEP_VALUES: readonly number[] = [1, 3, 4, 5];

/** The native module is loaded on first use, so importing this file never touches it (tests, Android). */
let loaded: Promise<HealthKit> | null = null;
function loadHealthKit(): Promise<HealthKit> {
  loaded ??= import('@kingstinct/react-native-healthkit');
  return loaded;
}

function startOfDay(localDate: string): Date {
  const [year, month, day] = localDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function endOfDay(localDate: string): Date {
  const [year, month, day] = localDate.split('-').map(Number);
  return new Date(year, month - 1, day + 1);
}

/** Apple Health (HealthKit), read-only. Apple does not tell an app whether read access was granted. */
export function createHealthKitProvider(): HealthProvider {
  return {
    source: 'healthkit',

    getAccess: async () => {
      const healthKit = await loadHealthKit();
      if (!(await healthKit.isHealthDataAvailableAsync())) {
        return 'unavailable';
      }
      const status = await healthKit.getRequestStatusForAuthorization({ toRead: READ_TYPES });
      // `shouldRequest` means the question was not asked yet.
      return status === healthKit.AuthorizationRequestStatus.shouldRequest
        ? 'needs_permission'
        : 'ready';
    },

    requestAccess: async () => {
      const healthKit = await loadHealthKit();
      return healthKit.requestAuthorization({ toRead: READ_TYPES });
    },

    // Daily totals are computed by HealthKit, which already avoids counting the same steps from two sources.
    readSteps: async ({ startDate, endDate }): Promise<StepsDay[]> => {
      const healthKit = await loadHealthKit();
      const from = startOfDay(startDate);
      const days = await healthKit.queryStatisticsCollectionForQuantity(
        STEPS,
        ['cumulativeSum'],
        from,
        { day: 1 },
        { unit: 'count', filter: { date: { startDate: from, endDate: endOfDay(endDate) } } },
      );
      return days.flatMap(day =>
        day.startDate === undefined || day.sumQuantity === undefined
          ? []
          : [{ localDate: toLocalDateString(day.startDate), steps: day.sumQuantity.quantity }],
      );
    },

    readSleepIntervals: async ({ startDate, endDate }): Promise<SleepInterval[]> => {
      const healthKit = await loadHealthKit();
      // Start a day early so a night that began the evening before the range is not cut in half.
      const from = startOfDay(startDate);
      from.setDate(from.getDate() - 1);
      const samples = await healthKit.queryCategorySamples(SLEEP, {
        limit: -1,
        filter: { date: { startDate: from, endDate: endOfDay(endDate) } },
      });
      return samples
        .filter(sample => ASLEEP_VALUES.includes(Number(sample.value)))
        .map(sample => ({
          start: sample.startDate.toISOString(),
          end: sample.endDate.toISOString(),
        }));
    },
  };
}
