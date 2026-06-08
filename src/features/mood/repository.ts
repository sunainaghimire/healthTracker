import type { MoodEntry } from './types';

/**
 * Storage contract for mood. A day has at most one mood (the latest wins), so
 * saving replaces whatever was there.
 */
export interface MoodRepository {
  /** The day's mood, or null if nothing is recorded. */
  getEntryForDate(localDate: string): Promise<MoodEntry | null>;
  /** Atomically replaces every mood entry for the entry's day with this one. */
  saveDayEntry(entry: MoodEntry): Promise<void>;
  deleteEntry(id: string): Promise<void>;
}
