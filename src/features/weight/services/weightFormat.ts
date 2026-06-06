import { formatNumber } from '../../../lib/format';
import type { UnitSystem } from '../../../lib/units';
import { WEIGHT_MAX_KG, WEIGHT_MIN_KG } from '../constants';
import { weightStrings } from '../strings';
import { roundWeightForDisplay } from './weightUnits';

const DISPLAY_DECIMALS = 1;

function formatOneDecimal(value: number): string {
  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: DISPLAY_DECIMALS,
    maximumFractionDigits: DISPLAY_DECIMALS,
  }).format(value);
}

export function getUnitLabel(system: UnitSystem): string {
  return system === 'metric' ? weightStrings.unitKg : weightStrings.unitLb;
}

export function getUnitName(system: UnitSystem): string {
  return system === 'metric' ? weightStrings.unitNameKg : weightStrings.unitNameLb;
}

/** Reads what the user typed as a decimal number (comma or point), or null if it is not one. */
export function parseWeightInput(text: string): number | null {
  const normalized = text.trim().replace(',', '.');
  return /^\d+(\.\d+)?$/.test(normalized) ? Number(normalized) : null;
}

/** Stored kilograms as a one-decimal number in the chosen unit, without the unit. */
export function formatWeightValue(kg: number, system: UnitSystem): string {
  return formatOneDecimal(roundWeightForDisplay(kg, system));
}

/** Text for the input box: one decimal, no thousands separator, point as decimal mark. */
export function formatWeightForInput(kg: number, system: UnitSystem): string {
  return roundWeightForDisplay(kg, system).toFixed(DISPLAY_DECIMALS);
}

/** Signed, neutral difference such as "+0.4" or "-1.2", or null when it rounds to zero. */
export function formatWeightChange(changeKg: number, system: UnitSystem): string | null {
  const rounded = roundWeightForDisplay(changeKg, system);
  if (rounded === 0) {
    return null;
  }
  return `${rounded > 0 ? '+' : '-'}${formatOneDecimal(Math.abs(rounded))}`;
}

export function getInvalidWeightMessage(system: UnitSystem): string {
  const min = roundWeightForDisplay(WEIGHT_MIN_KG, system);
  const max = roundWeightForDisplay(WEIGHT_MAX_KG, system);
  return weightStrings.invalidBetween(formatNumber(min), formatNumber(max), getUnitLabel(system));
}
