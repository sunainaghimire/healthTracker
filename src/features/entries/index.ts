export { AmountModal } from './components/AmountModal';
export { WaterCard } from './components/WaterCard';
export { UndoSnackbar } from './components/UndoSnackbar';
export {
  WATER_DEFAULT_GOAL_ML,
  WATER_QUICK_ADD_AMOUNTS_ML,
} from './constants';
export { useWaterLog, type AddWaterResult } from './hooks/useWaterLog';
export { useWaterReminder } from './hooks/useWaterReminder';
export type { WaterRepository } from './repository';
export { parseAmountInput } from './services/amountInput';
export { calculateProgress } from './services/waterService';
export type { DailyTotal, DateRange, WaterEntry } from './types';
export {
  useWaterRepository,
  WaterRepositoryProvider,
} from './WaterRepositoryContext';
