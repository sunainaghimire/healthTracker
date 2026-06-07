import { useCallback, useEffect, useRef, useState } from 'react';
import { logger } from '../../../lib/logger';
import { SLEEP_DEFAULT_GOAL_MINUTES } from '../constants';
import type { SleepRepository } from '../repository';
import {
  createManualSleepEntry,
  sortSleepEntries,
  validateSleep,
  validateSleepGoal,
} from '../services/sleepService';
import type { SleepEntry } from '../types';

export type SleepLogState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; entries: SleepEntry[]; goal: number };

export type SaveSleepResult =
  | { isSaved: true }
  | { isSaved: false; reason: 'out_of_range' | 'save_failed' };

export type SleepLog = {
  state: SleepLogState;
  /** Adds a session, or changes `existing` when given. The day is the wake-up date. */
  saveSleep: (minutes: number, existing?: SleepEntry) => Promise<SaveSleepResult>;
  /** Resolves to false when the session could not be deleted. */
  deleteSleep: (id: string) => Promise<boolean>;
  setGoal: (minutes: number) => Promise<SaveSleepResult>;
  reload: () => void;
  /** Loads again without a loading state, so the screen does not flash. */
  refresh: () => void;
};

async function loadSleepLog(repository: SleepRepository, localDate: string): Promise<SleepLogState> {
  try {
    const [entries, goal] = await Promise.all([
      repository.getEntriesForDate(localDate),
      repository.getGoal(),
    ]);
    return { status: 'ready', entries, goal: goal ?? SLEEP_DEFAULT_GOAL_MINUTES };
  } catch {
    logger.error('Failed to load the sleep log');
    return { status: 'error' };
  }
}

/** The sleep sessions and goal for one wake-up day (`YYYY-MM-DD`). */
export function useSleepLog(repository: SleepRepository, localDate: string): SleepLog {
  const [state, setState] = useState<SleepLogState>({ status: 'loading' });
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
    loadSleepLog(repository, localDate).then(loaded => {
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
  }, [repository, localDate, reloadCount, refreshCount]);

  const reload = useCallback((): void => setReloadCount(count => count + 1), []);
  const refresh = useCallback((): void => setRefreshCount(count => count + 1), []);

  const saveSleep = useCallback(
    async (minutes: number, existing?: SleepEntry): Promise<SaveSleepResult> => {
      const validation = validateSleep(minutes);
      if (!validation.isValid) {
        return { isSaved: false, reason: validation.reason };
      }
      const entry = createManualSleepEntry(validation.minutes, localDate, new Date(), existing);
      try {
        await repository.saveEntry(entry);
      } catch {
        logger.error('Failed to save sleep');
        return { isSaved: false, reason: 'save_failed' };
      }
      setState(current =>
        current.status === 'ready'
          ? {
              ...current,
              entries: sortSleepEntries([...current.entries.filter(e => e.id !== entry.id), entry]),
            }
          : current,
      );
      return { isSaved: true };
    },
    [repository, localDate],
  );

  const deleteSleep = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        await repository.deleteEntry(id);
      } catch {
        logger.error('Failed to delete sleep');
        return false;
      }
      setState(current =>
        current.status === 'ready'
          ? { ...current, entries: current.entries.filter(entry => entry.id !== id) }
          : current,
      );
      return true;
    },
    [repository],
  );

  const setGoal = useCallback(
    async (minutes: number): Promise<SaveSleepResult> => {
      const validation = validateSleepGoal(minutes);
      if (!validation.isValid) {
        return { isSaved: false, reason: validation.reason };
      }
      try {
        await repository.setGoal(validation.minutes);
      } catch {
        logger.error('Failed to save the sleep goal');
        return { isSaved: false, reason: 'save_failed' };
      }
      setState(current =>
        current.status === 'ready' ? { ...current, goal: validation.minutes } : current,
      );
      return { isSaved: true };
    },
    [repository],
  );

  return { state, saveSleep, deleteSleep, setGoal, reload, refresh };
}
