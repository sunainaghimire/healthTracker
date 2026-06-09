import { validateWaterGoalMl, WATER_DEFAULT_GOAL_ML } from '../../entries';
import { SLEEP_DEFAULT_GOAL_MINUTES, validateSleepGoal } from '../../sleep';
import { STEPS_DEFAULT_GOAL, validateStepsGoal } from '../../steps';

/** Metrics with an editable daily goal. Weight has no goal yet and mood never has one. */
export type GoalMetric = 'water' | 'steps' | 'sleep';

export const GOAL_METRICS: readonly GoalMetric[] = ['water', 'steps', 'sleep'];

/** Starting suggestions, in each metric's canonical unit (ml, steps, minutes). Never medical advice. */
export const GOAL_DEFAULTS: Record<GoalMetric, number> = {
  water: WATER_DEFAULT_GOAL_ML,
  steps: STEPS_DEFAULT_GOAL,
  sleep: SLEEP_DEFAULT_GOAL_MINUTES,
};

export type Goals = Record<GoalMetric, number>;

/** Whether `value` is an allowed goal for the metric (bounds live with each metric's feature). */
export function isValidGoal(metric: GoalMetric, value: number): boolean {
  switch (metric) {
    case 'water':
      return validateWaterGoalMl(value).isValid;
    case 'steps':
      return validateStepsGoal(value).isValid;
    default:
      return validateSleepGoal(value).isValid;
  }
}

export function isDefaultGoal(metric: GoalMetric, value: number): boolean {
  return value === GOAL_DEFAULTS[metric];
}
