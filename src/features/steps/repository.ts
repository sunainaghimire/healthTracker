import type { DailyValue, DayRange } from '../../lib/series';
import type { StepsEntry } from './types';

/**
 * Storage contract for steps. A day has at most one total, so saving replaces
 * whatever was there (including an imported total).
 */
export interface StepsRepository {
  /** The day's total, or null if nothing is recorded. */
  getEntryForDate(localDate: string): Promise<StepsEntry | null>;
  /** Atomically replaces every steps entry for the entry's day with this one. */
  saveDayEntry(entry: StepsEntry): Promise<void>;
  deleteEntry(id: string): Promise<void>;
  /** One step total per day that has one, oldest first. Days without a total are omitted. */
  getDailyValues(range: DayRange): Promise<DailyValue[]>;
  /** The daily goal in steps, or null if the user has not set one. */
  getGoal(): Promise<number | null>;
  setGoal(steps: number): Promise<void>;
}
