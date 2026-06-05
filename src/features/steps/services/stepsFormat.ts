import { en } from '../../../i18n/en';
import { formatNumber } from '../../../lib/format';
import { STEPS_GOAL_MAX, STEPS_GOAL_MIN, STEPS_MAX, STEPS_MIN } from '../constants';
import type { StepsSource } from '../types';

/**
 * Reads what the user typed as a whole number of steps, or null if it is not one.
 * Thousands separators ("8,500", "8 500") are accepted; decimals are not.
 */
export function parseStepsInput(text: string): number | null {
  const normalized = text.replace(/[,\s]/g, '');
  return /^\d+$/.test(normalized) ? Number(normalized) : null;
}

export function formatSteps(steps: number): string {
  return formatNumber(steps);
}

export function getInvalidStepsMessage(): string {
  return en.steps.invalidBetween(formatNumber(STEPS_MIN), formatNumber(STEPS_MAX));
}

export function getInvalidStepsGoalMessage(): string {
  return en.steps.invalidGoalBetween(formatNumber(STEPS_GOAL_MIN), formatNumber(STEPS_GOAL_MAX));
}

/** Label for an imported total, or null for manual entries. */
export function getSourceLabel(source: StepsSource): string | null {
  switch (source) {
    case 'healthkit':
      return en.steps.sourceHealthKit;
    case 'health_connect':
      return en.steps.sourceHealthConnect;
    default:
      return null;
  }
}
