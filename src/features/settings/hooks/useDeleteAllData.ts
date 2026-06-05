import { useCallback, useState } from 'react';
import { logger } from '../../../lib/logger';
import type { SettingsRepository } from '../repository';

export type DeleteStatus = 'idle' | 'working' | 'error' | 'done';

type DeleteAllDataHook = {
  status: DeleteStatus;
  /** Resolves to true once everything is deleted. */
  deleteAll: () => Promise<boolean>;
  /** Clears an error or success message. */
  dismiss: () => void;
};

/** Permanently deletes all data, then calls `onDeleted` so the app can reset what it holds in memory. */
export function useDeleteAllData(
  repository: SettingsRepository,
  onDeleted: () => void,
): DeleteAllDataHook {
  const [status, setStatus] = useState<DeleteStatus>('idle');

  const deleteAll = useCallback(async (): Promise<boolean> => {
    setStatus('working');
    try {
      await repository.deleteAll();
    } catch {
      logger.error('Failed to delete all data');
      setStatus('error');
      return false;
    }
    onDeleted();
    setStatus('done');
    return true;
  }, [repository, onDeleted]);

  const dismiss = useCallback((): void => setStatus('idle'), []);

  return { status, deleteAll, dismiss };
}
