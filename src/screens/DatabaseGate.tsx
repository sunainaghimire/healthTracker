import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ScreenMessage } from '../components/ScreenMessage';
import { initializeDatabase } from '../db';
import { createSqliteHealthSyncRepository } from '../db/sqliteHealthSyncRepository';
import { createSqliteMoodRepository } from '../db/sqliteMoodRepository';
import { createSqliteSettingsRepository } from '../db/sqliteSettingsRepository';
import { createSqliteSleepRepository } from '../db/sqliteSleepRepository';
import { createSqliteStepsRepository } from '../db/sqliteStepsRepository';
import { createSqliteWaterRepository } from '../db/sqliteWaterRepository';
import { createSqliteWeightRepository } from '../db/sqliteWeightRepository';
import { WaterRepositoryProvider, type WaterRepository } from '../features/entries';
import {
  SettingsRepositoryProvider,
  ThemePreferenceProvider,
  type SettingsRepository,
} from '../features/settings';
import {
  HealthSyncRepositoryProvider,
  type HealthSyncRepository,
} from '../features/health-sync';
import { MoodRepositoryProvider, type MoodRepository } from '../features/mood';
import { SleepRepositoryProvider, type SleepRepository } from '../features/sleep';
import { StepsRepositoryProvider, type StepsRepository } from '../features/steps';
import { WeightRepositoryProvider, type WeightRepository } from '../features/weight';
import { en } from '../i18n/en';
import { logger } from '../lib/logger';

export type Repositories = {
  water: WaterRepository;
  steps: StepsRepository;
  weight: WeightRepository;
  sleep: SleepRepository;
  mood: MoodRepository;
  healthSync: HealthSyncRepository;
  settings: SettingsRepository;
};

type GateState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; repositories: Repositories };

async function openRepositories(): Promise<Repositories> {
  const database = await initializeDatabase();
  return {
    water: createSqliteWaterRepository(database),
    steps: createSqliteStepsRepository(database),
    weight: createSqliteWeightRepository(database),
    sleep: createSqliteSleepRepository(database),
    mood: createSqliteMoodRepository(database),
    healthSync: createSqliteHealthSyncRepository(database),
    settings: createSqliteSettingsRepository(database),
  };
}

type Props = {
  children: ReactNode;
  /** Overridable so tests do not need a native database. */
  openRepositories?: () => Promise<Repositories>;
};

/** Opens the on-device database, then renders the app with its storage. Shows loading and error states. */
export function DatabaseGate({
  children,
  openRepositories: open = openRepositories,
}: Props): React.JSX.Element {
  const [state, setState] = useState<GateState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCancelled = false;
    setState({ status: 'loading' });
    open().then(
      repositories => !isCancelled && setState({ status: 'ready', repositories }),
      () => {
        logger.error('Failed to open the database');
        if (!isCancelled) {
          setState({ status: 'error' });
        }
      },
    );
    return () => {
      isCancelled = true;
    };
  }, [open, attempt]);

  const retry = useCallback((): void => setAttempt(count => count + 1), []);

  if (state.status === 'loading') {
    return <ScreenMessage isBusy title={en.status.loading} />;
  }
  if (state.status === 'error') {
    return (
      <ScreenMessage
        title={en.status.loadFailedTitle}
        message={en.status.loadFailedMessage}
        actionLabel={en.status.retry}
        onAction={retry}
      />
    );
  }
  return <RepositoryProviders repositories={state.repositories}>{children}</RepositoryProviders>;
}

type ProvidersProps = {
  repositories: Repositories;
  children: ReactNode;
};

/** Gives every screen its storage, and applies the saved theme. */
function RepositoryProviders({ repositories, children }: ProvidersProps): React.JSX.Element {
  const { water, steps, weight, sleep, mood, healthSync, settings } = repositories;
  return (
    <WaterRepositoryProvider value={water}>
      <StepsRepositoryProvider value={steps}>
        <WeightRepositoryProvider value={weight}>
          <SleepRepositoryProvider value={sleep}>
            <MoodRepositoryProvider value={mood}>
              <HealthSyncRepositoryProvider value={healthSync}>
                <SettingsRepositoryProvider value={settings}>
                  <ThemePreferenceProvider repository={settings}>{children}</ThemePreferenceProvider>
                </SettingsRepositoryProvider>
              </HealthSyncRepositoryProvider>
            </MoodRepositoryProvider>
          </SleepRepositoryProvider>
        </WeightRepositoryProvider>
      </StepsRepositoryProvider>
    </WaterRepositoryProvider>
  );
}
