import { createContext, useContext } from 'react';
import type { WeightRepository } from './repository';

const WeightRepositoryContext = createContext<WeightRepository | null>(null);

export const WeightRepositoryProvider = WeightRepositoryContext.Provider;

/** The weight storage for the running app. Must be used inside `WeightRepositoryProvider`. */
export function useWeightRepository(): WeightRepository {
  const repository = useContext(WeightRepositoryContext);
  if (repository === null) {
    throw new Error('useWeightRepository must be used inside WeightRepositoryProvider.');
  }
  return repository;
}
