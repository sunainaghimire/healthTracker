import type { ThemePreference } from '../../../theme/ThemePreferenceContext';
import type { SettingsRepository } from '../repository';
import type { DataSnapshot } from '../types';

/** Test double for SettingsRepository. */
export function createInMemorySettingsRepository(
  initial: Partial<DataSnapshot> = {},
): SettingsRepository {
  let theme: ThemePreference | null = null;
  let snapshot: DataSnapshot = {
    entries: initial.entries ?? [],
    goals: initial.goals ?? [],
    settings: initial.settings ?? [],
  };

  return {
    getThemePreference: async () => theme,
    setThemePreference: async preference => {
      theme = preference;
    },
    exportAll: async () => snapshot,
    deleteAll: async () => {
      theme = null;
      snapshot = { entries: [], goals: [], settings: [] };
    },
  };
}
