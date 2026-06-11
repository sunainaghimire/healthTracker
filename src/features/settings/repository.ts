import type { ThemePreference } from '../../theme/ThemePreferenceContext';
import type { DataSnapshot } from './types';

/** Storage contract for app-wide settings, export and deleting everything. */
export interface SettingsRepository {
  /** The saved theme choice, or null if the user never chose (follow the device). */
  getThemePreference(): Promise<ThemePreference | null>;
  setThemePreference(preference: ThemePreference): Promise<void>;
  /** Whether the first-launch walkthrough was finished or skipped. False if never saved. */
  getOnboardingCompleted(): Promise<boolean>;
  setOnboardingCompleted(): Promise<void>;
  /** The saved reminder settings as JSON text, or null if never saved. Parsed by the reminders feature. */
  getReminderConfigJson(): Promise<string | null>;
  setReminderConfigJson(json: string): Promise<void>;
  /** Every entry, goal and setting, for export. */
  exportAll(): Promise<DataSnapshot>;
  /** Permanently deletes all entries, goals and settings in one transaction. */
  deleteAll(): Promise<void>;
}
