export { WeightSection } from './components/WeightSection';
export type { WeightRepository } from './repository';
export { useWeightRepository, WeightRepositoryProvider } from './WeightRepositoryContext';
export type { WeightEntry, WeightSource } from './types';
export { formatWeightValue, getUnitLabel as getWeightUnitLabel } from './services/weightFormat';
