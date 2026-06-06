import { useCallback, useEffect, useRef, useState } from 'react';
import { logger } from '../../../lib/logger';
import { WEIGHT_RECENT_ENTRY_COUNT } from '../constants';
import type { WeightRepository } from '../repository';
import { createManualWeightEntry, validateWeight } from '../services/weightService';
import type { WeightEntry } from '../types';

export type WeightLogState =
  | { status: 'loading' }
  | { status: 'error' }
  /** `recent` is newest first: the latest entry, then the one before it. */
  | { status: 'ready'; recent: WeightEntry[] };

export type SaveWeightResult =
  | { isSaved: true }
  | { isSaved: false; reason: 'out_of_range' | 'save_failed' };

export type WeightLog = {
  state: WeightLogState;
  /** Adds a new entry, or changes the latest one when `editLatest` is true. Value is kilograms. */
  saveWeight: (kilograms: number, editLatest: boolean) => Promise<SaveWeightResult>;
  /** Deletes the latest entry. Resolves to false when it could not be deleted. */
  deleteLatest: () => Promise<boolean>;
  reload: () => void;
  /** Loads again without a loading state, so the screen does not flash. */
  refresh: () => void;
};

async function loadWeightLog(repository: WeightRepository): Promise<WeightLogState> {
  try {
    const recent = await repository.getRecentEntries(WEIGHT_RECENT_ENTRY_COUNT);
    return { status: 'ready', recent };
  } catch {
    logger.error('Failed to load the weight log');
    return { status: 'error' };
  }
}

/** The latest weight entries (kilograms). Several entries per day are kept. */
export function useWeightLog(repository: WeightRepository): WeightLog {
  const [state, setState] = useState<WeightLogState>({ status: 'loading' });
  const [reloadCount, setReloadCount] = useState(0);
  const [refreshCount, setRefreshCount] = useState(0);
  const handledRefreshCount = useRef(0);

  useEffect(() => {
    let isCancelled = false;
    const isRefresh = refreshCount !== handledRefreshCount.current;
    handledRefreshCount.current = refreshCount;
    if (!isRefresh) {
      setState({ status: 'loading' });
    }
    loadWeightLog(repository).then(loaded => {
      if (isCancelled) {
        return;
      }
      // A failed refresh keeps what is already on screen instead of replacing it with an error.
      setState(current =>
        isRefresh && loaded.status === 'error' && current.status === 'ready' ? current : loaded,
      );
    });
    return () => {
      isCancelled = true;
    };
  }, [repository, reloadCount, refreshCount]);

  const reload = useCallback((): void => setReloadCount(count => count + 1), []);
  const refresh = useCallback((): void => setRefreshCount(count => count + 1), []);

  const latest = state.status === 'ready' ? state.recent[0] : undefined;

  const applyLoaded = useCallback(async (): Promise<void> => {
    const loaded = await loadWeightLog(repository);
    setState(current => (loaded.status === 'ready' || current.status !== 'ready' ? loaded : current));
  }, [repository]);

  const saveWeight = useCallback(
    async (kilograms: number, editLatest: boolean): Promise<SaveWeightResult> => {
      const validation = validateWeight(kilograms);
      if (!validation.isValid) {
        return { isSaved: false, reason: validation.reason };
      }
      const existing = editLatest ? latest : undefined;
      const entry = createManualWeightEntry(validation.kilograms, new Date(), existing);
      try {
        await repository.saveEntry(entry);
      } catch {
        logger.error('Failed to save weight');
        return { isSaved: false, reason: 'save_failed' };
      }
      await applyLoaded();
      return { isSaved: true };
    },
    [repository, latest, applyLoaded],
  );

  const deleteLatest = useCallback(async (): Promise<boolean> => {
    if (latest === undefined) {
      return true;
    }
    try {
      await repository.deleteEntry(latest.id);
    } catch {
      logger.error('Failed to delete weight');
      return false;
    }
    await applyLoaded();
    return true;
  }, [repository, latest, applyLoaded]);

  return { state, saveWeight, deleteLatest, reload, refresh };
}
