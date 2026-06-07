import type { UnitSystem } from '../../../lib/units';

const KG_PER_LB = 0.45359237;
const DISPLAY_DECIMALS_FACTOR = 10;

export function kgToLb(kg: number): number {
  return kg / KG_PER_LB;
}

export function lbToKg(lb: number): number {
  return lb * KG_PER_LB;
}

/** Converts stored kilograms to the number shown in the chosen unit. Not rounded. */
export function kgToDisplayUnit(kg: number, system: UnitSystem): number {
  return system === 'metric' ? kg : kgToLb(kg);
}

/** Converts what the user typed (in the chosen unit) to kilograms for storage. */
export function displayUnitToKg(value: number, system: UnitSystem): number {
  return system === 'metric' ? value : lbToKg(value);
}

/** Rounds to one decimal for display only. Never use the result for storage. */
export function roundWeightForDisplay(kg: number, system: UnitSystem): number {
  return Math.round(kgToDisplayUnit(kg, system) * DISPLAY_DECIMALS_FACTOR) / DISPLAY_DECIMALS_FACTOR;
}
