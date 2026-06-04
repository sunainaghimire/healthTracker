import { en } from '../../../i18n/en';
import { formatNumber } from '../../../lib/format';
import { flOzToMl, mlToFlOz, roundWaterForDisplay, type UnitSystem } from '../../../lib/units';
import {
  WATER_GOAL_MAX_ML,
  WATER_GOAL_MIN_ML,
  WATER_MAX_ML,
  WATER_MIN_ML,
  WATER_QUICK_ADD_AMOUNTS_ML,
  WATER_QUICK_ADD_FL_OZ,
} from '../constants';
import { parseAmountInput } from './amountInput';

const FL_OZ_DECIMALS = 1;

export function getUnitLabel(system: UnitSystem): string {
  return system === 'metric' ? en.water.unitMl : en.water.unitFlOz;
}

/** The unit as spoken by screen readers, for example "millilitres". */
export function getUnitName(system: UnitSystem): string {
  return system === 'metric' ? en.water.unitNameMl : en.water.unitNameFlOz;
}

function formatFlOz(flOz: number): string {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: FL_OZ_DECIMALS }).format(flOz);
}

/** The number only, rounded for display (nearest 5 ml or 0.1 fl oz). */
export function formatWaterNumber(ml: number, system: UnitSystem): string {
  const rounded = roundWaterForDisplay(ml, system);
  return system === 'metric' ? formatNumber(rounded) : formatFlOz(rounded);
}

/** The amount with its unit, rounded for display, for example "250 ml" or "8.5 fl oz". */
export function formatWaterAmount(ml: number, system: UnitSystem): string {
  return en.water.amountWithUnit(formatWaterNumber(ml, system), getUnitLabel(system));
}

/** Text to prefill an input with. Millilitres stay exact; fluid ounces use one decimal. */
export function getEditableAmountText(ml: number, system: UnitSystem): string {
  if (system === 'metric') {
    return String(ml);
  }
  return String(Number(mlToFlOz(ml).toFixed(FL_OZ_DECIMALS)));
}

/** Reads what the user typed in the current unit and returns millilitres, or null if it is not a number. */
export function parseWaterInputToMl(text: string, system: UnitSystem): number | null {
  const value = parseAmountInput(text);
  if (value === null) {
    return null;
  }
  return system === 'metric' ? value : flOzToMl(value);
}

/** Quick-add amounts in millilitres for the unit system (what is saved), for example 8 fl oz as 236.6 ml. */
export function getQuickAddAmountsMl(system: UnitSystem): readonly number[] {
  return system === 'metric' ? WATER_QUICK_ADD_AMOUNTS_ML : WATER_QUICK_ADD_FL_OZ.map(flOzToMl);
}

const FL_OZ_BOUND_FACTOR = 10;

/**
 * A limit in the current unit. Fluid ounces round inward (lower bound up, upper bound down)
 * so the message never offers a value that would still be rejected.
 */
function formatBound(ml: number, system: UnitSystem, kind: 'min' | 'max'): string {
  if (system === 'metric') {
    return formatNumber(ml);
  }
  const scaled = mlToFlOz(ml) * FL_OZ_BOUND_FACTOR;
  const rounded = kind === 'min' ? Math.ceil(scaled) : Math.floor(scaled);
  return formatFlOz(rounded / FL_OZ_BOUND_FACTOR);
}

/** The "enter an amount between X and Y" message, with the limits in the current unit. */
export function getInvalidAmountMessage(system: UnitSystem): string {
  return en.water.invalidAmountBetween(
    formatBound(WATER_MIN_ML, system, 'min'),
    formatBound(WATER_MAX_ML, system, 'max'),
    getUnitLabel(system),
  );
}

export function getInvalidGoalMessage(system: UnitSystem): string {
  return en.water.invalidGoalBetween(
    formatBound(WATER_GOAL_MIN_ML, system, 'min'),
    formatBound(WATER_GOAL_MAX_ML, system, 'max'),
    getUnitLabel(system),
  );
}
