import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { logger } from '../../../lib/logger';
import {
  ThemePreferenceContext,
  type ThemePreference,
  type ThemePreferenceValue,
} from '../../../theme/ThemePreferenceContext';
import type { SettingsRepository } from '../repository';

type Props = {
  repository: SettingsRepository;
  children: ReactNode;
};

/** Loads the saved theme choice and applies it across the app. Follows the device until it is loaded. */
export function ThemePreferenceProvider({ repository, children }: Props): React.JSX.Element {
  const [preference, setPreferenceState] = useState<ThemePreference>('system');

  useEffect(() => {
    let isCancelled = false;
    repository.getThemePreference().then(
      saved => {
        if (!isCancelled && saved !== null) {
          setPreferenceState(saved);
        }
      },
      () => logger.error('Failed to load the theme setting'),
    );
    return () => {
      isCancelled = true;
    };
  }, [repository]);

  const setPreference = useCallback(
    async (next: ThemePreference): Promise<boolean> => {
      try {
        await repository.setThemePreference(next);
      } catch {
        logger.error('Failed to save the theme setting');
        return false;
      }
      setPreferenceState(next);
      return true;
    },
    [repository],
  );

  const reset = useCallback((): void => setPreferenceState('system'), []);

  const value = useMemo<ThemePreferenceValue>(
    () => ({ preference, setPreference, reset }),
    [preference, setPreference, reset],
  );

  return <ThemePreferenceContext.Provider value={value}>{children}</ThemePreferenceContext.Provider>;
}
