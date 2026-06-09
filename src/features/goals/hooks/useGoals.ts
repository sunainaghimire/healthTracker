import { useCallback, useEffect, useRef, useState } from 'react';
import { logger } from '../../../lib/logger';
import { useWaterRepository } from '../../entries';
import { useSleepRepository } from '../../sleep';
import { useStepsRepository } from '../../steps';
import {
  GOAL_DEFAULTS,
  isValidGoal,
  type GoalMetric,
  type Goals,
} from '../services/goalService';

export type GoalsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; goals: Goals };

export type SaveGoalResult =
  | { isSaved: true }
  | { isSaved: false; reason: 'out_of_range' | 'save_failed' };

export type GoalsLog = {
  state: GoalsState;
  /** Saves a goal given in the metric's canonical unit (ml, steps or minutes). */
  setGoal: (metric: GoalMetric, value: number) => Promise<SaveGoalResult>;
  /** Puts the starting suggestion back. Resolves to false when it could not be saved. */
  resetGoal: (metric: GoalMetric) => Promise<boolean>;
  reload: () => void;
  /** Loads again without a loading state, so the list does not flash. */
  refresh: () => void;
};

/** Reads and writes the daily goals of every metric through that metric's own storage. */
export function useGoals(): GoalsLog {
  const water = useWaterRepository();
  const steps = useStepsRepository();
  const sleep = useSleepRepository();
  const [state, setState] = useState<GoalsState>({ status: 'loading' });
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
    Promise.all([water.getGoalMl(), steps.getGoal(), sleep.getGoal()]).then(
      ([waterGoal, stepsGoal, sleepGoal]) => {
        if (!isCancelled) {
          setState({
            status: 'ready',
            goals: {
              water: waterGoal ?? GOAL_DEFAULTS.water,
              steps: stepsGoal ?? GOAL_DEFAULTS.steps,
              sleep: sleepGoal ?? GOAL_DEFAULTS.sleep,
            },
          });
        }
      },
      () => {
        logger.error('Failed to load the goals');
        // A failed refresh keeps what is already on screen instead of replacing it with an error.
        if (!isCancelled) {
          setState(current => (isRefresh && current.status === 'ready' ? current : { status: 'error' }));
        }
      },
    );
    return () => {
      isCancelled = true;
    };
  }, [water, steps, sleep, reloadCount, refreshCount]);

  const reload = useCallback((): void => setReloadCount(count => count + 1), []);
  const refresh = useCallback((): void => setRefreshCount(count => count + 1), []);

  const setGoal = useCallback(
    async (metric: GoalMetric, value: number): Promise<SaveGoalResult> => {
      if (!isValidGoal(metric, value)) {
        return { isSaved: false, reason: 'out_of_range' };
      }
      try {
        if (metric === 'water') {
          await water.setGoalMl(value);
        } else if (metric === 'steps') {
          await steps.setGoal(value);
        } else {
          await sleep.setGoal(value);
        }
      } catch {
        logger.error('Failed to save a goal');
        return { isSaved: false, reason: 'save_failed' };
      }
      setState(current =>
        current.status === 'ready'
          ? { status: 'ready', goals: { ...current.goals, [metric]: value } }
          : current,
      );
      return { isSaved: true };
    },
    [water, steps, sleep],
  );

  const resetGoal = useCallback(
    async (metric: GoalMetric): Promise<boolean> =>
      (await setGoal(metric, GOAL_DEFAULTS[metric])).isSaved,
    [setGoal],
  );

  return { state, setGoal, resetGoal, reload, refresh };
}
