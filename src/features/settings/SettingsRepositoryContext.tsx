import { createContext, useContext } from 'react';
import type { SettingsRepository } from './repository';

const SettingsRepositoryContext = createContext<SettingsRepository | null>(null);

export const SettingsRepositoryProvider = SettingsRepositoryContext.Provider;

/** The settings storage for the running app. Must be used inside `SettingsRepositoryProvider`. */
export function useSettingsRepository(): SettingsRepository {
  const repository = useContext(SettingsRepositoryContext);
  if (repository === null) {
    throw new Error('useSettingsRepository must be used inside SettingsRepositoryProvider.');
  }
  return repository;
}
