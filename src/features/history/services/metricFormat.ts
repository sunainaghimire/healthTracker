import { en } from '../../../i18n/en';
import type { UnitSystem } from '../../../lib/units';
import { moodStrings } from '../../mood';
import { formatSleepDuration } from '../../sleep';
import { formatSteps } from '../../steps';
import { formatWeightValue, getWeightUnitLabel } from '../../weight';
import type { HistoryMetric } from '../types';

export const METRIC_LABELS: Record<HistoryMetric, string> = {
  water: en.history.metricWater,
  steps: en.history.metricSteps,
  sleep: en.history.metricSleep,
  weight: en.history.metricWeight,
  mood: en.history.metricMood,
};

/** Mood is a fixed 1 to 5 scale; every other metric scales to its goal or its best day. */
export const MOOD_SCALE_MAX = 5;

/** A stored value as text with its unit, for the day list and the chart summary. */
export function formatSeriesValue(
  metric: HistoryMetric,
  value: number,
  unitSystem: UnitSystem,
): string {
  switch (metric) {
    case 'steps':
      return `${formatSteps(value)} ${en.steps.unit}`;
    case 'sleep':
      return formatSleepDuration(value);
    case 'weight':
      return `${formatWeightValue(value, unitSystem)} ${getWeightUnitLabel(unitSystem)}`;
    case 'mood': {
      const level = Math.round(value) as keyof typeof moodStrings.levels;
      return en.history.moodValue(moodStrings.levels[level] ?? '', level);
    }
    default:
      return String(value);
  }
}
