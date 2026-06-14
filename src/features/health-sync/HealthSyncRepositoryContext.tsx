import { createContext, useContext } from 'react';
import type { HealthSyncRepository } from './repository';

const HealthSyncRepositoryContext = createContext<HealthSyncRepository | null>(null);

export const HealthSyncRepositoryProvider = HealthSyncRepositoryContext.Provider;

/** The health sync storage for the running app. Must be used inside `HealthSyncRepositoryProvider`. */
export function useHealthSyncRepository(): HealthSyncRepository {
  const repository = useContext(HealthSyncRepositoryContext);
  if (repository === null) {
    throw new Error('useHealthSyncRepository must be used inside HealthSyncRepositoryProvider.');
  }
  return repository;
}
