import { createContext, useContext } from 'react';
import { Platform } from 'react-native';
import { isExpoGo } from '../../lib/runtime';
import type { DayRange } from '../../lib/series';
import { createHealthConnectProvider } from './adapters/healthConnectProvider';
import { createHealthKitProvider } from './adapters/healthKitProvider';
import { createNoopHealthProvider } from './adapters/noopHealthProvider';
import type { HealthAccess, HealthSource, SleepInterval, StepsDay } from './types';

/**
 * What the app needs from a health store. Read-only: nothing is ever written back. The adapters
 * return plain values, so the rest of the app never sees a library type.
 */
export interface HealthProvider {
  /** Which store this is, or null for the stand-in used where there is none. */
  readonly source: HealthSource | null;
  getAccess(): Promise<HealthAccess>;
  /** Shows the system permission dialog for steps and sleep. Resolves to whether reading can start. */
  requestAccess(): Promise<boolean>;
  readSteps(range: DayRange): Promise<StepsDay[]>;
  readSleepIntervals(range: DayRange): Promise<SleepInterval[]>;
}

function createPlatformProvider(): HealthProvider {
  if (isExpoGo()) {
    return createNoopHealthProvider();
  }
  if (Platform.OS === 'ios') {
    return createHealthKitProvider();
  }
  if (Platform.OS === 'android') {
    return createHealthConnectProvider();
  }
  return createNoopHealthProvider();
}

const HealthProviderContext = createContext<HealthProvider>(createPlatformProvider());

export const HealthProviderProvider = HealthProviderContext.Provider;

/** The health store for this device (HealthKit, Health Connect, or a stand-in), unless a provider replaces it. */
export function useHealthProvider(): HealthProvider {
  return useContext(HealthProviderContext);
}
