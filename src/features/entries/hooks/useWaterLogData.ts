import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { logger } from '../../../lib/logger';
import { getDefaultUnitSystem, type UnitSystem } from '../../../lib/units';
import { WATER_DEFAULT_GOAL_ML } from '../constants';
import type { WaterRepository } from '../repository';
import type { WaterEntry } from '../types';

export type WaterLogState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; entries: WaterEntry[]; goalMl: number; unitSystem: UnitSystem };

async function loadWaterLog(
  repository: WaterRepository,
  localDate: string,
): Promise<WaterLogState> {
  try {
    const [entries, goalMl, unitSystem] = await Promise.all([
      repository.getEntriesForDate(localDate),
      repository.getGoalMl(),
      repository.getUnitSystem(),
    ]);
    return {
      status: 'ready',
      entries,
      goalMl: goalMl ?? WATER_DEFAULT_GOAL_ML,
      unitSystem: unitSystem ?? getDefaultUnitSystem(),
    };
  } catch {
    logger.error('Failed to load the water log');
    return { status: 'error' };
  }
}

type WaterLogData = {
  state: WaterLogState;
  setState: Dispatch<SetStateAction<WaterLogState>>;
  /** Loads again, for example after an error. */
  reload: () => void;
};

/** Loads one day's entries and the goal, and exposes the state for the actions to update. */
export function useWaterLogData(repository: WaterRepository, localDate: string): WaterLogData {
  const [state, setState] = useState<WaterLogState>({ status: 'loading' });
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isCancelled = false;
    setState({ status: 'loading' });
    loadWaterLog(repository, localDate).then(loaded => {
      if (!isCancelled) {
        setState(loaded);
      }
    });
    return () => {
      isCancelled = true;
    };
  }, [repository, localDate, reloadCount]);

  const reload = useCallback((): void => setReloadCount(count => count + 1), []);

  return { state, setState, reload };
}
