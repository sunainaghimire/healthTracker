import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { logger } from '../../../lib/logger';
import { useHealthSyncRepository } from '../HealthSyncRepositoryContext';
import { useHealthProvider } from '../provider';
import { runHealthSync } from '../services/runSync';
import { isSyncDue } from '../services/syncWindow';

/**
 * Syncs when the app opens and when it returns to the foreground, at most once an hour, and only while
 * connected. There is no background sync. Renders nothing; failures are logged without any values.
 */
export function HealthSyncRunner(): null {
  const provider = useHealthProvider();
  const repository = useHealthSyncRepository();
  const isRunning = useRef(false);

  useEffect(() => {
    const syncIfDue = async (): Promise<void> => {
      if (isRunning.current || provider.source === null) {
        return;
      }
      isRunning.current = true;
      try {
        const { isEnabled, lastSyncAt } = await repository.getStatus();
        if (isEnabled && isSyncDue(new Date(), lastSyncAt) && (await provider.getAccess()) === 'ready') {
          await runHealthSync(provider, repository);
        }
      } catch {
        logger.error('Automatic health sync failed');
      } finally {
        isRunning.current = false;
      }
    };

    syncIfDue();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        syncIfDue();
      }
    });
    return () => subscription.remove();
  }, [provider, repository]);

  return null;
}
