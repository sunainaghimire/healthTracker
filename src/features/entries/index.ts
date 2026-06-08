export { AmountModal, type AmountModalProps } from './components/AmountModal';
export { EntryRow } from './components/EntryRow';
export { UndoSnackbar } from './components/UndoSnackbar';
export { WaterCard } from './components/WaterCard';
export { WATER_DEFAULT_GOAL_ML } from './constants';
export { getSaveFailureMessage } from './hooks/saveFailureMessage';
export { useCurrentLocalDate } from './hooks/useCurrentLocalDate';
export type { SaveWaterResult } from './hooks/useWaterActions';
export { useRefreshWhenActive } from './hooks/useRefreshWhenActive';
export { useWaterDialog } from './hooks/useWaterDialog';
export { useWaterLog } from './hooks/useWaterLog';
export { useWaterReminder } from './hooks/useWaterReminder';
export type { WaterRepository } from './repository';
export { formatWaterAmount, getQuickAddAmountsMl } from './services/waterFormat';
export { calculateProgress } from './services/waterService';
export type { DailyTotal, DateRange, WaterEntry } from './types';
export {
  useWaterRepository,
  WaterRepositoryProvider,
} from './WaterRepositoryContext';
export {
  getEditableAmountText,
  getInvalidGoalMessage,
  getUnitLabel,
  getUnitName,
  parseWaterInputToMl,
} from './services/waterFormat';
export { validateWaterGoalMl } from './services/waterService';
