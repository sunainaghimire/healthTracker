import { useState, type ReactNode } from 'react';
import { createInMemorySleepRepository } from '../features/sleep/testing/inMemorySleepRepository';
import { SleepRepositoryProvider } from '../features/sleep';
import { createInMemoryStepsRepository } from '../features/steps/testing/inMemoryStepsRepository';
import { StepsRepositoryProvider } from '../features/steps';
import { createInMemoryWeightRepository } from '../features/weight/testing/inMemoryWeightRepository';
import { WeightRepositoryProvider } from '../features/weight';

/** Test helper: gives Home its steps, sleep and weight storage, all empty and in memory. */
export function MetricRepositoriesProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const [steps] = useState(createInMemoryStepsRepository);
  const [sleep] = useState(createInMemorySleepRepository);
  const [weight] = useState(createInMemoryWeightRepository);
  return (
    <StepsRepositoryProvider value={steps}>
      <SleepRepositoryProvider value={sleep}>
        <WeightRepositoryProvider value={weight}>{children}</WeightRepositoryProvider>
      </SleepRepositoryProvider>
    </StepsRepositoryProvider>
  );
}
