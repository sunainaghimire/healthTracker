import { useCallback, useMemo } from 'react';
import type { WaterRepository } from '../repository';
import { calculateTotalMlForDate } from '../services/waterService';
import type { WaterEntry } from '../types';
import { useUndoWindow } from './useUndoWindow';
import { useWaterActions, type WaterActions } from './useWaterActions';
import { useWaterLogData, type WaterLogState } from './useWaterLogData';

export type WaterLog = WaterActions & {
  state: WaterLogState;
  /** Total for the chosen day, in millilitres. */
  dayTotalMl: number;
  /** The chosen day's entries, newest first. */
  dayEntries: WaterEntry[];
  /** The entry that can still be undone, or null once the undo window closes. */
  undoableEntry: WaterEntry | null;
  undoLastAdd: () => Promise<void>;
  reload: () => void;
  /** Loads again without a loading state, so the screen does not flash. */
  refresh: () => void;
};

const NO_ENTRIES: WaterEntry[] = [];

/** The log for one local day (`YYYY-MM-DD`): today on Home, or any past day in Day Detail. */
export function useWaterLog(repository: WaterRepository, localDate: string): WaterLog {
  const { state, setState, reload, refresh } = useWaterLogData(repository, localDate);
  const { undoableId, openUndoWindow, closeUndoWindow } = useUndoWindow();
  const actions = useWaterActions(repository, setState, openUndoWindow);

  const undoLastAdd = useCallback(async (): Promise<void> => {
    if (undoableId !== null) {
      closeUndoWindow();
      await actions.deleteEntry(undoableId);
    }
  }, [undoableId, closeUndoWindow, actions]);

  const entries = state.status === 'ready' ? state.entries : NO_ENTRIES;
  const dayTotalMl = useMemo(
    () => calculateTotalMlForDate(entries, localDate),
    [entries, localDate],
  );
  const dayEntries = useMemo(() => [...entries].reverse(), [entries]);
  const undoableEntry = useMemo(
    () => entries.find(entry => entry.id === undoableId) ?? null,
    [entries, undoableId],
  );

  return { ...actions, state, dayTotalMl, dayEntries, undoableEntry, undoLastAdd, reload, refresh };
}
