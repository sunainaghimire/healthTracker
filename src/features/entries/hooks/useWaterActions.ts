import { useCallback, type Dispatch, type SetStateAction } from 'react';
import { logger } from '../../../lib/logger';
import type { UnitSystem } from '../../../lib/units';
import type { WaterRepository } from '../repository';
import {
  createWaterEntry,
  validateWaterAmountMl,
  validateWaterGoalMl,
} from '../services/waterService';
import type { WaterEntry } from '../types';
import type { WaterLogState } from './useWaterLogData';

export type SaveWaterResult =
  | { isSaved: true }
  | { isSaved: false; reason: 'out_of_range' | 'save_failed' };

export type WaterActions = {
  addWater: (amountMl: number) => Promise<SaveWaterResult>;
  updateEntry: (entryId: string, amountMl: number) => Promise<SaveWaterResult>;
  /** Resolves to false when the entry could not be deleted. */
  deleteEntry: (entryId: string) => Promise<boolean>;
  setGoal: (goalMl: number) => Promise<SaveWaterResult>;
  /** Resolves to false when the choice could not be saved. */
  setUnitSystem: (system: UnitSystem) => Promise<boolean>;
};

type SetState = Dispatch<SetStateAction<WaterLogState>>;

function appendEntry(state: WaterLogState, entry: WaterEntry): WaterLogState {
  return state.status === 'ready' ? { ...state, entries: [...state.entries, entry] } : state;
}

function replaceAmount(state: WaterLogState, entryId: string, amountMl: number): WaterLogState {
  return state.status === 'ready'
    ? {
        ...state,
        entries: state.entries.map(entry =>
          entry.id === entryId ? { ...entry, value: amountMl } : entry,
        ),
      }
    : state;
}

function replaceGoal(state: WaterLogState, goalMl: number): WaterLogState {
  return state.status === 'ready' ? { ...state, goalMl } : state;
}

function removeEntry(state: WaterLogState, entryId: string): WaterLogState {
  return state.status === 'ready'
    ? { ...state, entries: state.entries.filter(entry => entry.id !== entryId) }
    : state;
}

/** Saves changes through the repository first, then updates what is on screen. */
export function useWaterActions(
  repository: WaterRepository,
  setState: SetState,
  onEntryAdded: (entryId: string) => void,
): WaterActions {
  const addWater = useCallback(
    async (amountMl: number): Promise<SaveWaterResult> => {
      const validation = validateWaterAmountMl(amountMl);
      if (!validation.isValid) {
        return { isSaved: false, reason: validation.reason };
      }
      const entry = createWaterEntry(validation.amountMl, new Date());
      try {
        await repository.addEntry(entry);
      } catch {
        logger.error('Failed to save a water entry');
        return { isSaved: false, reason: 'save_failed' };
      }
      setState(current => appendEntry(current, entry));
      onEntryAdded(entry.id);
      return { isSaved: true };
    },
    [repository, setState, onEntryAdded],
  );

  const updateEntry = useCallback(
    async (entryId: string, amountMl: number): Promise<SaveWaterResult> => {
      const validation = validateWaterAmountMl(amountMl);
      if (!validation.isValid) {
        return { isSaved: false, reason: validation.reason };
      }
      try {
        await repository.updateEntryAmount(entryId, validation.amountMl);
      } catch {
        logger.error('Failed to update a water entry');
        return { isSaved: false, reason: 'save_failed' };
      }
      setState(current => replaceAmount(current, entryId, validation.amountMl));
      return { isSaved: true };
    },
    [repository, setState],
  );

  const deleteEntry = useCallback(
    async (entryId: string): Promise<boolean> => {
      try {
        await repository.deleteEntry(entryId);
      } catch {
        logger.error('Failed to delete a water entry');
        return false;
      }
      setState(current => removeEntry(current, entryId));
      return true;
    },
    [repository, setState],
  );

  const setGoal = useCallback(
    async (goalMl: number): Promise<SaveWaterResult> => {
      const validation = validateWaterGoalMl(goalMl);
      if (!validation.isValid) {
        return { isSaved: false, reason: validation.reason };
      }
      try {
        await repository.setGoalMl(validation.amountMl);
      } catch {
        logger.error('Failed to save the water goal');
        return { isSaved: false, reason: 'save_failed' };
      }
      setState(current => replaceGoal(current, validation.amountMl));
      return { isSaved: true };
    },
    [repository, setState],
  );

  const setUnitSystem = useCallback(
    async (system: UnitSystem): Promise<boolean> => {
      try {
        await repository.setUnitSystem(system);
      } catch {
        logger.error('Failed to save the unit system');
        return false;
      }
      setState(current =>
        current.status === 'ready' ? { ...current, unitSystem: system } : current,
      );
      return true;
    },
    [repository, setState],
  );

  return { addWater, updateEntry, deleteEntry, setGoal, setUnitSystem };
}
