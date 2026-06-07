import type { SleepEntry } from './types';

/** Storage contract for sleep. A day can hold several sessions; they sum. */
export interface SleepRepository {
  /** Every session that ended on this local day, oldest first. */
  getEntriesForDate(localDate: string): Promise<SleepEntry[]>;
  /** Inserts the session, or replaces the one with the same id. */
  saveEntry(entry: SleepEntry): Promise<void>;
  deleteEntry(id: string): Promise<void>;
  /** The daily goal in minutes, or null if the user has not set one. */
  getGoal(): Promise<number | null>;
  setGoal(minutes: number): Promise<void>;
}
