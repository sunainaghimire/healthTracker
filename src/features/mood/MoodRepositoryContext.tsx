import { createContext, useContext } from 'react';
import type { MoodRepository } from './repository';

const MoodRepositoryContext = createContext<MoodRepository | null>(null);

export const MoodRepositoryProvider = MoodRepositoryContext.Provider;

/** The mood storage for the running app. Must be used inside `MoodRepositoryProvider`. */
export function useMoodRepository(): MoodRepository {
  const repository = useContext(MoodRepositoryContext);
  if (repository === null) {
    throw new Error('useMoodRepository must be used inside MoodRepositoryProvider.');
  }
  return repository;
}
