import { useCallback, useMemo, useState } from 'react';
import { toLocalDateString } from '../../../lib/date';
import { logger } from '../../../lib/logger';
import type { WaterRepository } from '../repository';
import {
  calculateTotalMlForDate,
  createWaterEntry,
  validateWaterAmountMl,
} from '../services/waterService';
import type { WaterEntry } from '../types';
import { useUndoWindow } from './useUndoWindow';
import { useWaterLogData, type WaterLogState } from './useWaterLogData';

export type AddWaterResult =
  | { isSaved: true }
  | { isSaved: false; reason: 'out_of_range' | 'save_failed' };

export type WaterLog = {
  state: WaterLogState;
  todayTotalMl: number;
  /** The entry that can still be undone, or null once the undo window closes. */
  undoableEntry: WaterEntry | null;
  addWater: (amountMl: number) => Promise<AddWaterResult>;
  undoLastAdd: () => Promise<void>;
  reload: () => void;
};

function appendEntry(state: WaterLogState, entry: WaterEntry): WaterLogState {
  return state.status === 'ready' ? { ...state, entries: [...state.entries, entry] } : state;
}

function removeEntry(state: WaterLogState, entryId: string): WaterLogState {
  return state.status === 'ready'
    ? { ...state, entries: state.entries.filter(entry => entry.id !== entryId) }
    : state;
}

export function useWaterLog(repository: WaterRepository): WaterLog {
  const [localDate] = useState(() => toLocalDateString(new Date()));
  const { state, setState, reload } = useWaterLogData(repository, localDate);
  const { undoableId, openUndoWindow, closeUndoWindow } = useUndoWindow();

  const addWater = useCallback(
    async (amountMl: number): Promise<AddWaterResult> => {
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
      openUndoWindow(entry.id);
      return { isSaved: true };
    },
    [repository, setState, openUndoWindow],
  );

  const undoLastAdd = useCallback(async (): Promise<void> => {
    if (undoableId === null) {
      return;
    }
    closeUndoWindow();
    try {
      await repository.deleteEntry(undoableId);
    } catch {
      logger.error('Failed to undo a water entry');
      return;
    }
    setState(current => removeEntry(current, undoableId));
  }, [repository, undoableId, setState, closeUndoWindow]);

  const todayTotalMl = useMemo(
    () => (state.status === 'ready' ? calculateTotalMlForDate(state.entries, localDate) : 0),
    [state, localDate],
  );
  const undoableEntry = useMemo(
    () =>
      state.status === 'ready'
        ? (state.entries.find(entry => entry.id === undoableId) ?? null)
        : null,
    [state, undoableId],
  );

  return { state, todayTotalMl, undoableEntry, addWater, undoLastAdd, reload };
}
