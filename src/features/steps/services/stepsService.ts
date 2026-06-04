import { getDeviceTimezone } from '../../../lib/date';
import { createClientId } from '../../../lib/id';
import { STEPS_GOAL_MAX, STEPS_GOAL_MIN, STEPS_MAX, STEPS_MIN } from '../constants';
import type { StepsEntry, StepsValidation } from '../types';

function validateWithin(steps: number, min: number, max: number): StepsValidation {
  if (!Number.isInteger(steps) || steps < min || steps > max) {
    return { isValid: false, reason: 'out_of_range' };
  }
  return { isValid: true, steps };
}

/** A day's step count: a whole number from 0 to 100,000. */
export function validateSteps(steps: number): StepsValidation {
  return validateWithin(steps, STEPS_MIN, STEPS_MAX);
}

export function validateStepsGoal(steps: number): StepsValidation {
  return validateWithin(steps, STEPS_GOAL_MIN, STEPS_GOAL_MAX);
}

/**
 * Builds the manual total for a day. Editing keeps the existing entry's id so the
 * row is updated in place; a manual entry always takes over from an imported one.
 */
export function createManualStepsEntry(
  steps: number,
  localDate: string,
  now: Date,
  existingId?: string,
): StepsEntry {
  return {
    id: existingId ?? createClientId(now),
    type: 'steps',
    value: steps,
    recordedAt: now.toISOString(),
    localDate,
    timezone: getDeviceTimezone(),
    source: 'manual',
  };
}

/**
 * Picks the total to show when a day has more than one entry. A manual entry
 * (the user's edit) wins over imported ones; otherwise the latest import wins.
 */
export function resolveDayEntry(entries: readonly StepsEntry[]): StepsEntry | null {
  const manual = entries.filter(entry => entry.source === 'manual');
  const candidates = manual.length > 0 ? manual : entries;
  return candidates.reduce<StepsEntry | null>(
    (latest, entry) => (latest === null || entry.recordedAt > latest.recordedAt ? entry : latest),
    null,
  );
}
