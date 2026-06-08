import { useCallback, useEffect, useRef, useState } from 'react';
import { logger } from '../../../lib/logger';
import type { MoodRepository } from '../repository';
import { createMoodEntry, validateMood } from '../services/moodService';
import type { MoodEntry } from '../types';

export type MoodLogState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; entry: MoodEntry | null };

export type SaveMoodResult =
  | { isSaved: true }
  | { isSaved: false; reason: 'mood_out_of_range' | 'note_too_long' | 'save_failed' };

export type MoodLog = {
  state: MoodLogState;
  /** Sets the day's mood. The day's existing note is kept. */
  saveMood: (mood: number) => Promise<SaveMoodResult>;
  /** Sets the note on the day's mood. Needs a mood to already be saved. */
  saveNote: (note: string) => Promise<SaveMoodResult>;
  /** Resolves to false when the day's mood could not be deleted. */
  deleteMood: () => Promise<boolean>;
  reload: () => void;
  /** Loads again without a loading state, so the screen does not flash. */
  refresh: () => void;
};

async function loadMoodLog(repository: MoodRepository, localDate: string): Promise<MoodLogState> {
  try {
    return { status: 'ready', entry: await repository.getEntryForDate(localDate) };
  } catch {
    logger.error('Failed to load the mood log');
    return { status: 'error' };
  }
}

/** The mood for one local day (`YYYY-MM-DD`). One per day; the latest wins. */
export function useMoodLog(repository: MoodRepository, localDate: string): MoodLog {
  const [state, setState] = useState<MoodLogState>({ status: 'loading' });
  const [reloadCount, setReloadCount] = useState(0);
  const [refreshCount, setRefreshCount] = useState(0);
  const handledRefreshCount = useRef(0);

  useEffect(() => {
    let isCancelled = false;
    const isRefresh = refreshCount !== handledRefreshCount.current;
    handledRefreshCount.current = refreshCount;
    if (!isRefresh) {
      setState({ status: 'loading' });
    }
    loadMoodLog(repository, localDate).then(loaded => {
      if (isCancelled) {
        return;
      }
      // A failed refresh keeps what is already on screen instead of replacing it with an error.
      setState(current =>
        isRefresh && loaded.status === 'error' && current.status === 'ready' ? current : loaded,
      );
    });
    return () => {
      isCancelled = true;
    };
  }, [repository, localDate, reloadCount, refreshCount]);

  const reload = useCallback((): void => setReloadCount(count => count + 1), []);
  const refresh = useCallback((): void => setRefreshCount(count => count + 1), []);

  const existing = state.status === 'ready' ? state.entry : null;
  const existingId = existing?.id;
  const existingNote = existing?.note ?? null;
  const existingValue = existing?.value;

  const store = useCallback(
    async (mood: number, note: string | null): Promise<SaveMoodResult> => {
      const validation = validateMood(mood, note);
      if (!validation.isValid) {
        return { isSaved: false, reason: validation.reason };
      }
      const entry = createMoodEntry(
        validation.mood,
        validation.note,
        localDate,
        new Date(),
        existingId,
      );
      try {
        await repository.saveDayEntry(entry);
      } catch {
        logger.error('Failed to save mood');
        return { isSaved: false, reason: 'save_failed' };
      }
      setState({ status: 'ready', entry });
      return { isSaved: true };
    },
    [repository, localDate, existingId],
  );

  const saveMood = useCallback(
    (mood: number): Promise<SaveMoodResult> => store(mood, existingNote),
    [store, existingNote],
  );

  const saveNote = useCallback(
    async (note: string): Promise<SaveMoodResult> => {
      if (existingValue === undefined) {
        return { isSaved: false, reason: 'mood_out_of_range' };
      }
      return store(existingValue, note);
    },
    [store, existingValue],
  );

  const deleteMood = useCallback(async (): Promise<boolean> => {
    if (existingId === undefined) {
      return true;
    }
    try {
      await repository.deleteEntry(existingId);
    } catch {
      logger.error('Failed to delete mood');
      return false;
    }
    setState({ status: 'ready', entry: null });
    return true;
  }, [repository, existingId]);

  return { state, saveMood, saveNote, deleteMood, reload, refresh };
}
