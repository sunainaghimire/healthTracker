export type UnitSystem = 'metric' | 'imperial';

/** US fluid ounce. */
const ML_PER_FL_OZ = 29.5735295625;
const ML_DISPLAY_STEP = 5;
const FL_OZ_DISPLAY_FACTOR = 10;
/** Regions that use US customary units by default. */
const IMPERIAL_REGIONS: readonly string[] = ['US', 'LR', 'MM'];

export function mlToFlOz(ml: number): number {
  return ml / ML_PER_FL_OZ;
}

export function flOzToMl(flOz: number): number {
  return flOz * ML_PER_FL_OZ;
}

/** Rounds a water amount in ml for display: nearest 5 ml, or 0.1 fl oz. Never use the result for storage. */
export function roundWaterForDisplay(ml: number, system: UnitSystem): number {
  if (system === 'metric') {
    return Math.round(ml / ML_DISPLAY_STEP) * ML_DISPLAY_STEP;
  }
  return Math.round(mlToFlOz(ml) * FL_OZ_DISPLAY_FACTOR) / FL_OZ_DISPLAY_FACTOR;
}

/** Picks the default unit system from a locale such as "en-US" or "ne-NP". */
export function getDefaultUnitSystem(locale: string = getDeviceLocale()): UnitSystem {
  const region = /[-_]([A-Za-z]{2})(?:$|[-_])/.exec(locale)?.[1]?.toUpperCase();
  return region !== undefined && IMPERIAL_REGIONS.includes(region) ? 'imperial' : 'metric';
}

function getDeviceLocale(): string {
  return Intl.NumberFormat().resolvedOptions().locale;
}
