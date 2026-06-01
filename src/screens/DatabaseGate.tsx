import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ScreenMessage } from '../components/ScreenMessage';
import { initializeDatabase } from '../db';
import { createSqliteWaterRepository } from '../db/sqliteWaterRepository';
import { WaterRepositoryProvider, type WaterRepository } from '../features/entries';
import { en } from '../i18n/en';
import { logger } from '../lib/logger';

type GateState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; repository: WaterRepository };

async function openWaterRepository(): Promise<WaterRepository> {
  return createSqliteWaterRepository(await initializeDatabase());
}

type Props = {
  children: ReactNode;
  /** Overridable so tests do not need a native database. */
  openRepository?: () => Promise<WaterRepository>;
};

/** Opens the on-device database, then renders the app with its storage. Shows loading and error states. */
export function DatabaseGate({
  children,
  openRepository = openWaterRepository,
}: Props): React.JSX.Element {
  const [state, setState] = useState<GateState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCancelled = false;
    setState({ status: 'loading' });
    openRepository().then(
      repository => !isCancelled && setState({ status: 'ready', repository }),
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
  }, [openRepository, attempt]);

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
  return (
    <WaterRepositoryProvider value={state.repository}>{children}</WaterRepositoryProvider>
  );
}
