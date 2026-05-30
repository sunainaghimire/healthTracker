import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toLocalDateString } from '../../../lib/date';
import { UNDO_WINDOW_MS } from '../constants';
import {
  calculateTotalMlForDate,
  createWaterEntry,
  validateWaterAmountMl,
} from '../services/waterService';
import type { WaterAmountValidation, WaterEntry } from '../types';

export type WaterLog = {
  todayTotalMl: number;
  /** The entry that can still be undone, or null once the undo window closes. */
  undoableEntry: WaterEntry | null;
  addWater: (amountMl: number) => WaterAmountValidation;
  undoLastAdd: () => void;
};

export function useWaterLog(): WaterLog {
  const [entries, setEntries] = useState<WaterEntry[]>([]);
  const [undoableId, setUndoableId] = useState<string | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearUndoTimer = useCallback((): void => {
    if (undoTimer.current !== null) {
      clearTimeout(undoTimer.current);
      undoTimer.current = null;
    }
  }, []);

  useEffect(() => clearUndoTimer, [clearUndoTimer]);

  const addWater = useCallback(
    (amountMl: number): WaterAmountValidation => {
      const validation = validateWaterAmountMl(amountMl);
      if (!validation.isValid) {
        return validation;
      }
      const entry = createWaterEntry(validation.amountMl, new Date());
      setEntries(current => [...current, entry]);
      setUndoableId(entry.id);
      clearUndoTimer();
      undoTimer.current = setTimeout(() => setUndoableId(null), UNDO_WINDOW_MS);
      return validation;
    },
    [clearUndoTimer],
  );

  const undoLastAdd = useCallback((): void => {
    clearUndoTimer();
    setEntries(current => current.filter(entry => entry.id !== undoableId));
    setUndoableId(null);
  }, [clearUndoTimer, undoableId]);

  const todayTotalMl = useMemo(
    () => calculateTotalMlForDate(entries, toLocalDateString(new Date())),
    [entries],
  );
  const undoableEntry = useMemo(
    () => entries.find(entry => entry.id === undoableId) ?? null,
    [entries, undoableId],
  );

  return { todayTotalMl, undoableEntry, addWater, undoLastAdd };
}
