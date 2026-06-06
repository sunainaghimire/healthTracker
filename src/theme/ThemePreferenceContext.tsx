import { createContext, useContext } from 'react';

export type ThemePreference = 'system' | 'light' | 'dark';

export type ThemePreferenceValue = {
  preference: ThemePreference;
  /** Saves the choice and applies it right away. Resolves to false if it could not be saved. */
  setPreference: (preference: ThemePreference) => Promise<boolean>;
  /** Goes back to following the device without saving (used after all data is deleted). */
  reset: () => void;
};

/** Null outside a provider, which means "follow the device". */
export const ThemePreferenceContext = createContext<ThemePreferenceValue | null>(null);

export function useThemePreference(): ThemePreferenceValue | null {
  return useContext(ThemePreferenceContext);
}
