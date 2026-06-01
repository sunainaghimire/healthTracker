import { createContext, useContext } from 'react';
import type { WaterRepository } from './repository';

const WaterRepositoryContext = createContext<WaterRepository | null>(null);

export const WaterRepositoryProvider = WaterRepositoryContext.Provider;

/** The water storage for the running app. Must be used inside `WaterRepositoryProvider`. */
export function useWaterRepository(): WaterRepository {
  const repository = useContext(WaterRepositoryContext);
  if (repository === null) {
    throw new Error('useWaterRepository must be used inside WaterRepositoryProvider.');
  }
  return repository;
}
