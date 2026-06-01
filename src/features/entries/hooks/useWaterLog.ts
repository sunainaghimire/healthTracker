import { useCallback, useMemo, useState } from 'react';
import { toLocalDateString } from '../../../lib/date';
import type { WaterRepository } from '../repository';
import { calculateTotalMlForDate } from '../services/waterService';
import type { WaterEntry } from '../types';
import { useUndoWindow } from './useUndoWindow';
import { useWaterActions, type WaterActions } from './useWaterActions';
import { useWaterLogData, type WaterLogState } from './useWaterLogData';

export type WaterLog = WaterActions & {
  state: WaterLogState;
  todayTotalMl: number;
  /** Today's entries, newest first. */
  todayEntries: WaterEntry[];
  /** The entry that can still be undone, or null once the undo window closes. */
  undoableEntry: WaterEntry | null;
  undoLastAdd: () => Promise<void>;
  reload: () => void;
};

const NO_ENTRIES: WaterEntry[] = [];

export function useWaterLog(repository: WaterRepository): WaterLog {
  const [localDate] = useState(() => toLocalDateString(new Date()));
  const { state, setState, reload } = useWaterLogData(repository, localDate);
  const { undoableId, openUndoWindow, closeUndoWindow } = useUndoWindow();
  const actions = useWaterActions(repository, setState, openUndoWindow);

  const undoLastAdd = useCallback(async (): Promise<void> => {
    if (undoableId !== null) {
      closeUndoWindow();
      await actions.deleteEntry(undoableId);
    }
  }, [undoableId, closeUndoWindow, actions]);

  const entries = state.status === 'ready' ? state.entries : NO_ENTRIES;
  const todayTotalMl = useMemo(
    () => calculateTotalMlForDate(entries, localDate),
    [entries, localDate],
  );
  const todayEntries = useMemo(() => [...entries].reverse(), [entries]);
  const undoableEntry = useMemo(
    () => entries.find(entry => entry.id === undoableId) ?? null,
    [entries, undoableId],
  );

  return { ...actions, state, todayTotalMl, todayEntries, undoableEntry, undoLastAdd, reload };
}
