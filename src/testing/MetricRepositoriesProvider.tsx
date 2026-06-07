import { useState, type ReactNode } from 'react';
import { createInMemoryMoodRepository } from '../features/mood/testing/inMemoryMoodRepository';
import { MoodRepositoryProvider } from '../features/mood';
import { createInMemorySleepRepository } from '../features/sleep/testing/inMemorySleepRepository';
import { SleepRepositoryProvider } from '../features/sleep';
import { createInMemoryStepsRepository } from '../features/steps/testing/inMemoryStepsRepository';
import { StepsRepositoryProvider } from '../features/steps';
import { createInMemoryWeightRepository } from '../features/weight/testing/inMemoryWeightRepository';
import { WeightRepositoryProvider } from '../features/weight';

/** Test helper: gives Home its steps, sleep, weight and mood storage, all empty and in memory. */
export function MetricRepositoriesProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const [steps] = useState(createInMemoryStepsRepository);
  const [sleep] = useState(createInMemorySleepRepository);
  const [weight] = useState(createInMemoryWeightRepository);
  const [mood] = useState(createInMemoryMoodRepository);
  return (
    <StepsRepositoryProvider value={steps}>
      <SleepRepositoryProvider value={sleep}>
        <WeightRepositoryProvider value={weight}>
          <MoodRepositoryProvider value={mood}>{children}</MoodRepositoryProvider>
        </WeightRepositoryProvider>
      </SleepRepositoryProvider>
    </StepsRepositoryProvider>
  );
}
