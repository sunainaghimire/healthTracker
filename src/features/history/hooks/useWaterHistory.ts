import { useCallback, useEffect, useState } from 'react';
import { getDefaultUnitSystem, type UnitSystem } from '../../../lib/units';
import { logger } from '../../../lib/logger';
import { WATER_DEFAULT_GOAL_ML, type WaterRepository } from '../../entries';
import { buildHistoryDays, getHistoryRange } from '../services/historyService';
import { HISTORY_PERIOD_DAYS, type HistoryDay, type HistoryPeriod } from '../types';

export type HistoryState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; days: HistoryDay[]; goalMl: number; unitSystem: UnitSystem };

type Options = {
  period: HistoryPeriod;
  /** Today's local date; the window ends here. */
  endDate: string;
  /** Only loads while the screen is showing, and reloads each time it is shown again. */
  isActive: boolean;
};

async function loadHistory(
  repository: WaterRepository,
  period: HistoryPeriod,
  endDate: string,
): Promise<HistoryState> {
  try {
    const dayCount = HISTORY_PERIOD_DAYS[period];
    const [totals, goalMl, unitSystem] = await Promise.all([
      repository.getDailyTotals(getHistoryRange(endDate, dayCount)),
      repository.getGoalMl(),
      repository.getUnitSystem(),
    ]);
    return {
      status: 'ready',
      days: buildHistoryDays(totals, endDate, dayCount),
      goalMl: goalMl ?? WATER_DEFAULT_GOAL_ML,
      unitSystem: unitSystem ?? getDefaultUnitSystem(),
    };
  } catch {
    logger.error('Failed to load the water history');
    return { status: 'error' };
  }
}

/** Daily totals for the chosen window. Keeps showing old data while it refreshes. */
export function useWaterHistory(
  repository: WaterRepository,
  { period, endDate, isActive }: Options,
): { state: HistoryState; reload: () => void } {
  const [state, setState] = useState<HistoryState>({ status: 'loading' });
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    if (!isActive) {
      return undefined;
    }
    let isCancelled = false;
    setState(current => (current.status === 'ready' ? current : { status: 'loading' }));
    loadHistory(repository, period, endDate).then(loaded => {
      if (!isCancelled) {
        setState(loaded);
      }
    });
    return () => {
      isCancelled = true;
    };
  }, [repository, period, endDate, isActive, reloadCount]);

  const reload = useCallback((): void => setReloadCount(count => count + 1), []);

  return { state, reload };
}
