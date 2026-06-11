import type { ThemePreference } from '../../../theme/ThemePreferenceContext';
import type { SettingsRepository } from '../repository';
import type { DataSnapshot } from '../types';

/** Test double for SettingsRepository. */
export function createInMemorySettingsRepository(
  initial: Partial<DataSnapshot> = {},
): SettingsRepository {
  let theme: ThemePreference | null = null;
  let isOnboardingCompleted = false;
  let reminderConfigJson: string | null = null;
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
    getReminderConfigJson: async () => reminderConfigJson,
    setReminderConfigJson: async json => {
      reminderConfigJson = json;
    },
    getOnboardingCompleted: async () => isOnboardingCompleted,
    setOnboardingCompleted: async () => {
      isOnboardingCompleted = true;
    },
    exportAll: async () => snapshot,
    deleteAll: async () => {
      theme = null;
      isOnboardingCompleted = false;
      reminderConfigJson = null;
      snapshot = { entries: [], goals: [], settings: [] };
    },
  };
}
