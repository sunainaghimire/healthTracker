import { createContext, useContext } from 'react';
import type { StepsRepository } from './repository';

const StepsRepositoryContext = createContext<StepsRepository | null>(null);

export const StepsRepositoryProvider = StepsRepositoryContext.Provider;

/** The steps storage for the running app. Must be used inside `StepsRepositoryProvider`. */
export function useStepsRepository(): StepsRepository {
  const repository = useContext(StepsRepositoryContext);
  if (repository === null) {
    throw new Error('useStepsRepository must be used inside StepsRepositoryProvider.');
  }
  return repository;
}
