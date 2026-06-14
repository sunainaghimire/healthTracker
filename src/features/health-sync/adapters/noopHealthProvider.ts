import type { HealthProvider } from '../provider';

/** Used where there is no health store: reports it as unavailable and reads nothing. */
export function createNoopHealthProvider(): HealthProvider {
  return {
    source: null,
    getAccess: async () => 'unavailable',
    requestAccess: async () => false,
    readSteps: async () => [],
    readSleepIntervals: async () => [],
  };
}
