import { getDeviceTimezone, toLocalDateString } from '../../../lib/date';
import { createClientId } from '../../../lib/id';
import { WEIGHT_MAX_KG, WEIGHT_MIN_KG } from '../constants';
import type { WeightEntry, WeightValidation } from '../types';

/** A weight in kilograms must be a finite number from 20 to 400. */
export function validateWeight(kilograms: number): WeightValidation {
  if (!Number.isFinite(kilograms) || kilograms < WEIGHT_MIN_KG || kilograms > WEIGHT_MAX_KG) {
    return { isValid: false, reason: 'out_of_range' };
  }
  return { isValid: true, kilograms };
}

/**
 * Builds a manual entry. A new entry is stamped now; editing keeps the existing id and
 * time so the reading stays where it was logged and its row is updated in place.
 */
export function createManualWeightEntry(
  kilograms: number,
  now: Date,
  existing?: WeightEntry,
): WeightEntry {
  if (existing !== undefined) {
    return { ...existing, value: kilograms };
  }
  return {
    id: createClientId(now),
    type: 'weight',
    value: kilograms,
    recordedAt: now.toISOString(),
    localDate: toLocalDateString(now),
    timezone: getDeviceTimezone(),
    source: 'manual',
  };
}

/** Kilograms change from the previous entry to the latest, or null with fewer than two. */
export function getChangeFromPrevious(recent: readonly WeightEntry[]): number | null {
  return recent.length < 2 ? null : recent[0].value - recent[1].value;
}
