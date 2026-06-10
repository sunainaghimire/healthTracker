import { useCallback, useEffect, useState } from 'react';
import { logger } from '../../../lib/logger';
import type { DailyValue } from '../../../lib/series';
import { useMoodRepository } from '../../mood';
import { SLEEP_DEFAULT_GOAL_MINUTES, useSleepRepository } from '../../sleep';
import { STEPS_DEFAULT_GOAL, useStepsRepository } from '../../steps';
import { useWeightRepository } from '../../weight';
import { getHistoryRange } from '../services/historyService';
import { buildSeriesDays } from '../services/seriesService';
import { HISTORY_PERIOD_DAYS, type HistoryMetric, type HistoryPeriod, type SeriesDay } from '../types';

export type MetricHistoryState =
  | { status: 'loading' }
  | { status: 'error' }
  | {
      status: 'ready';
      days: SeriesDay[];
      /** The daily goal in the metric's unit, or null for weight and mood (no goal). */
      goal: number | null;
    };

type Options = {
  metric: Exclude<HistoryMetric, 'water'>;
  period: HistoryPeriod;
  /** Today's local date; the window ends here. */
  endDate: string;
  /** Only loads while the screen is showing, and reloads each time it is shown again. */
  isActive: boolean;
};

type Loaders = {
  values: (range: ReturnType<typeof getHistoryRange>) => Promise<DailyValue[]>;
  goal: () => Promise<number | null>;
};

/** Daily values for the chosen metric and window; keeps showing old data while it refreshes. */
export function useMetricHistory({ metric, period, endDate, isActive }: Options): {
  state: MetricHistoryState;
  reload: () => void;
} {
  const steps = useStepsRepository();
  const sleep = useSleepRepository();
  const weight = useWeightRepository();
  const mood = useMoodRepository();
  const [state, setState] = useState<MetricHistoryState>({ status: 'loading' });
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    if (!isActive) {
      return undefined;
    }
    const loaders: Record<Options['metric'], Loaders> = {
      steps: {
        values: range => steps.getDailyValues(range),
        goal: async () => (await steps.getGoal()) ?? STEPS_DEFAULT_GOAL,
      },
      sleep: {
        values: range => sleep.getDailyValues(range),
        goal: async () => (await sleep.getGoal()) ?? SLEEP_DEFAULT_GOAL_MINUTES,
      },
      weight: { values: range => weight.getDailyValues(range), goal: async () => null },
      mood: { values: range => mood.getDailyValues(range), goal: async () => null },
    };
    let isCancelled = false;
    setState(current => (current.status === 'ready' ? current : { status: 'loading' }));
    const dayCount = HISTORY_PERIOD_DAYS[period];
    Promise.all([
      loaders[metric].values(getHistoryRange(endDate, dayCount)),
      loaders[metric].goal(),
    ]).then(
      ([values, goal]) => {
        if (!isCancelled) {
          setState({ status: 'ready', days: buildSeriesDays(values, endDate, dayCount), goal });
        }
      },
      () => {
        logger.error('Failed to load the history');
        if (!isCancelled) {
          setState({ status: 'error' });
        }
      },
    );
    return () => {
      isCancelled = true;
    };
  }, [steps, sleep, weight, mood, metric, period, endDate, isActive, reloadCount]);

  const reload = useCallback((): void => setReloadCount(count => count + 1), []);

  return { state, reload };
}
