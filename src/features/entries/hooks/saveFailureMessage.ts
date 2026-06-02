import { en } from '../../../i18n/en';
import type { UnitSystem } from '../../../lib/units';
import { getInvalidAmountMessage } from '../services/waterFormat';
import type { SaveWaterResult } from './useWaterActions';

/** The message to show for a failed save, or null if the save worked. */
export function getSaveFailureMessage(result: SaveWaterResult, system: UnitSystem): string | null {
  if (result.isSaved) {
    return null;
  }
  return result.reason === 'out_of_range' ? getInvalidAmountMessage(system) : en.errors.saveFailed;
}
