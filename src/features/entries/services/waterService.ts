import { getDeviceTimezone, toLocalDateString } from '../../../lib/date';
import { createClientId } from '../../../lib/id';
import {
  WATER_GOAL_MAX_ML,
  WATER_GOAL_MIN_ML,
  WATER_MAX_ML,
  WATER_MIN_ML,
} from '../constants';
import type { WaterAmountValidation, WaterEntry } from '../types';

export function validateWaterAmountMl(amountMl: number): WaterAmountValidation {
  const isFiniteNumber = Number.isFinite(amountMl);
  if (!isFiniteNumber || amountMl < WATER_MIN_ML || amountMl > WATER_MAX_ML) {
    return { isValid: false, reason: 'out_of_range' };
  }
  return { isValid: true, amountMl };
}

export function validateWaterGoalMl(goalMl: number): WaterAmountValidation {
  if (!Number.isFinite(goalMl) || goalMl < WATER_GOAL_MIN_ML || goalMl > WATER_GOAL_MAX_ML) {
    return { isValid: false, reason: 'out_of_range' };
  }
  return { isValid: true, amountMl: goalMl };
}

export function createWaterEntry(amountMl: number, now: Date): WaterEntry {
  return {
    id: createClientId(now),
    type: 'water',
    value: amountMl,
    recordedAt: now.toISOString(),
    localDate: toLocalDateString(now),
    timezone: getDeviceTimezone(),
    source: 'manual',
  };
}

export function calculateTotalMlForDate(
  entries: readonly WaterEntry[],
  localDate: string,
): number {
  return entries
    .filter(entry => entry.localDate === localDate)
    .reduce((sum, entry) => sum + entry.value, 0);
}

/** Progress toward the goal as a 0..1 fraction, capped at 1. */
export function calculateProgress(totalMl: number, goalMl: number): number {
  if (goalMl <= 0) {
    return 0;
  }
  return Math.min(totalMl / goalMl, 1);
}
