import { useState, type ReactNode } from 'react';
import { createInMemoryStepsRepository } from '../features/steps/testing/inMemoryStepsRepository';
import { StepsRepositoryProvider } from '../features/steps';
import { createInMemoryWeightRepository } from '../features/weight/testing/inMemoryWeightRepository';
import { WeightRepositoryProvider } from '../features/weight';

/** Test helper: gives Home its steps and weight storage, all empty and in memory. */
export function MetricRepositoriesProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const [steps] = useState(createInMemoryStepsRepository);
  const [weight] = useState(createInMemoryWeightRepository);
  return (
    <StepsRepositoryProvider value={steps}>
      <WeightRepositoryProvider value={weight}>{children}</WeightRepositoryProvider>
    </StepsRepositoryProvider>
  );
}
