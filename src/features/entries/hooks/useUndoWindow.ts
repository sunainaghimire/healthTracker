import { useCallback, useEffect, useRef, useState } from 'react';
import { UNDO_WINDOW_MS } from '../constants';

type UndoWindow = {
  /** Id of the entry that can still be undone, or null once the window closes. */
  undoableId: string | null;
  openUndoWindow: (entryId: string) => void;
  closeUndoWindow: () => void;
};

/** Keeps the most recent entry undoable for a few seconds. */
export function useUndoWindow(): UndoWindow {
  const [undoableId, setUndoableId] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback((): void => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const openUndoWindow = useCallback(
    (entryId: string): void => {
      clearTimer();
      setUndoableId(entryId);
      timer.current = setTimeout(() => setUndoableId(null), UNDO_WINDOW_MS);
    },
    [clearTimer],
  );

  const closeUndoWindow = useCallback((): void => {
    clearTimer();
    setUndoableId(null);
  }, [clearTimer]);

  return { undoableId, openUndoWindow, closeUndoWindow };
}
