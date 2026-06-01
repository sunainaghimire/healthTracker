import { en } from '../../../i18n/en';
import type { SaveWaterResult } from './useWaterActions';

/** The message to show for a failed save, or null if the save worked. */
export function getSaveFailureMessage(result: SaveWaterResult): string | null {
  if (result.isSaved) {
    return null;
  }
  return result.reason === 'out_of_range' ? en.water.invalidAmount : en.errors.saveFailed;
}
