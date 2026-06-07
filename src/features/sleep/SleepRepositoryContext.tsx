import { createContext, useContext } from 'react';
import type { SleepRepository } from './repository';

const SleepRepositoryContext = createContext<SleepRepository | null>(null);

export const SleepRepositoryProvider = SleepRepositoryContext.Provider;

/** The sleep storage for the running app. Must be used inside `SleepRepositoryProvider`. */
export function useSleepRepository(): SleepRepository {
  const repository = useContext(SleepRepositoryContext);
  if (repository === null) {
    throw new Error('useSleepRepository must be used inside SleepRepositoryProvider.');
  }
  return repository;
}
