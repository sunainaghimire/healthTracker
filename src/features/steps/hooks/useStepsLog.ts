import { useCallback, useEffect, useRef, useState } from 'react';
import { logger } from '../../../lib/logger';
import { STEPS_DEFAULT_GOAL } from '../constants';
import type { StepsRepository } from '../repository';
import {
  createManualStepsEntry,
  validateSteps,
  validateStepsGoal,
} from '../services/stepsService';
import type { StepsEntry } from '../types';

export type StepsLogState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; entry: StepsEntry | null; goal: number };

export type SaveStepsResult =
  | { isSaved: true }
  | { isSaved: false; reason: 'out_of_range' | 'save_failed' };

export type StepsLog = {
  state: StepsLogState;
  /** Replaces the day's total (an imported one too) with a manual count. */
  saveSteps: (steps: number) => Promise<SaveStepsResult>;
  /** Resolves to false when the day's total could not be deleted. */
  deleteSteps: () => Promise<boolean>;
  setGoal: (steps: number) => Promise<SaveStepsResult>;
  reload: () => void;
  /** Loads again without a loading state, so the screen does not flash. */
  refresh: () => void;
};

async function loadStepsLog(repository: StepsRepository, localDate: string): Promise<StepsLogState> {
  try {
    const [entry, goal] = await Promise.all([
      repository.getEntryForDate(localDate),
      repository.getGoal(),
    ]);
    return { status: 'ready', entry, goal: goal ?? STEPS_DEFAULT_GOAL };
  } catch {
    logger.error('Failed to load the steps log');
    return { status: 'error' };
  }
}

/** The step total and goal for one local day (`YYYY-MM-DD`). */
export function useStepsLog(repository: StepsRepository, localDate: string): StepsLog {
  const [state, setState] = useState<StepsLogState>({ status: 'loading' });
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
    loadStepsLog(repository, localDate).then(loaded => {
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

  const existingId = state.status === 'ready' ? state.entry?.id : undefined;
  const saveSteps = useCallback(
    async (steps: number): Promise<SaveStepsResult> => {
      const validation = validateSteps(steps);
      if (!validation.isValid) {
        return { isSaved: false, reason: validation.reason };
      }
      const entry = createManualStepsEntry(validation.steps, localDate, new Date(), existingId);
      try {
        await repository.saveDayEntry(entry);
      } catch {
        logger.error('Failed to save steps');
        return { isSaved: false, reason: 'save_failed' };
      }
      setState(current => (current.status === 'ready' ? { ...current, entry } : current));
      return { isSaved: true };
    },
    [repository, localDate, existingId],
  );

  const deleteSteps = useCallback(async (): Promise<boolean> => {
    if (existingId === undefined) {
      return true;
    }
    try {
      await repository.deleteEntry(existingId);
    } catch {
      logger.error('Failed to delete steps');
      return false;
    }
    setState(current => (current.status === 'ready' ? { ...current, entry: null } : current));
    return true;
  }, [repository, existingId]);

  const setGoal = useCallback(
    async (steps: number): Promise<SaveStepsResult> => {
      const validation = validateStepsGoal(steps);
      if (!validation.isValid) {
        return { isSaved: false, reason: validation.reason };
      }
      try {
        await repository.setGoal(validation.steps);
      } catch {
        logger.error('Failed to save the steps goal');
        return { isSaved: false, reason: 'save_failed' };
      }
      setState(current =>
        current.status === 'ready' ? { ...current, goal: validation.steps } : current,
      );
      return { isSaved: true };
    },
    [repository],
  );

  return { state, saveSteps, deleteSteps, setGoal, reload, refresh };
}
