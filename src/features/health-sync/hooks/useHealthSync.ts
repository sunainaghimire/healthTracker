import { useCallback, useEffect, useRef, useState } from 'react';
import { logger } from '../../../lib/logger';
import { useHealthProvider } from '../provider';
import { useHealthSyncRepository } from '../HealthSyncRepositoryContext';
import { runHealthSync } from '../services/runSync';
import type { HealthAccess, SyncStatus } from '../types';

export type SyncPhase = 'idle' | 'syncing' | 'failed';

export type HealthSyncState =
  | { status: 'loading' }
  | { status: 'error' }
  | {
      status: 'ready';
      sync: SyncStatus;
      access: HealthAccess;
      phase: SyncPhase;
      /** True when the permission dialog was answered with "no" in this session. */
      wasDenied: boolean;
    };

export type HealthSync = {
  state: HealthSyncState;
  /**
   * Asks for permission (after the caller explained why), then connects and runs the first import.
   * Resolves to false when permission was not given or connecting failed.
   */
  connect: () => Promise<boolean>;
  /** Stops future imports. Data already imported stays. */
  disconnect: () => Promise<void>;
  /** Runs a sync now, whatever the time since the last one. */
  syncNow: () => Promise<void>;
  /** Reads the status again without showing a loading state. */
  refresh: () => void;
  reload: () => void;
};

/** The health store connection: status, connect and disconnect, and manual sync. */
export function useHealthSync(): HealthSync {
  const provider = useHealthProvider();
  const repository = useHealthSyncRepository();
  const [state, setState] = useState<HealthSyncState>({ status: 'loading' });
  const [reloadCount, setReloadCount] = useState(0);
  const [refreshCount, setRefreshCount] = useState(0);
  const handledRefreshCount = useRef(0);
  const isSyncing = useRef(false);

  useEffect(() => {
    let isCancelled = false;
    const isRefresh = refreshCount !== handledRefreshCount.current;
    handledRefreshCount.current = refreshCount;
    if (!isRefresh) {
      setState({ status: 'loading' });
    }
    Promise.all([repository.getStatus(), provider.getAccess()]).then(
      ([sync, access]) => {
        if (!isCancelled) {
          setState(current => ({
            status: 'ready',
            sync,
            access,
            phase: current.status === 'ready' ? current.phase : 'idle',
            wasDenied: current.status === 'ready' ? current.wasDenied : false,
          }));
        }
      },
      () => {
        logger.error('Failed to load the health sync status');
        if (!isCancelled) {
          setState(current => (isRefresh && current.status === 'ready' ? current : { status: 'error' }));
        }
      },
    );
    return () => {
      isCancelled = true;
    };
  }, [provider, repository, reloadCount, refreshCount]);

  const patch = useCallback(
    (update: Partial<Extract<HealthSyncState, { status: 'ready' }>>): void =>
      setState(current => (current.status === 'ready' ? { ...current, ...update } : current)),
    [],
  );

  const syncNow = useCallback(async (): Promise<void> => {
    if (isSyncing.current) {
      return;
    }
    isSyncing.current = true;
    patch({ phase: 'syncing' });
    try {
      await runHealthSync(provider, repository);
      patch({ phase: 'idle', sync: await repository.getStatus() });
    } catch {
      logger.error('Health sync failed');
      patch({ phase: 'failed' });
    } finally {
      isSyncing.current = false;
    }
  }, [provider, repository, patch]);

  const connect = useCallback(async (): Promise<boolean> => {
    try {
      const isAllowed = await provider.requestAccess();
      if (!isAllowed) {
        patch({ wasDenied: true });
        return false;
      }
      await repository.setEnabled(true);
      patch({ wasDenied: false, access: 'ready', sync: await repository.getStatus() });
    } catch {
      logger.error('Failed to connect to the health store');
      patch({ phase: 'failed' });
      return false;
    }
    await syncNow();
    return true;
  }, [provider, repository, patch, syncNow]);

  const disconnect = useCallback(async (): Promise<void> => {
    try {
      await repository.setEnabled(false);
      patch({ sync: await repository.getStatus() });
    } catch {
      logger.error('Failed to disconnect from the health store');
      patch({ phase: 'failed' });
    }
  }, [repository, patch]);

  const reload = useCallback((): void => setReloadCount(count => count + 1), []);
  const refresh = useCallback((): void => setRefreshCount(count => count + 1), []);

  return { state, connect, disconnect, syncNow, refresh, reload };
}
