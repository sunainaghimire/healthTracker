import type { DailyValue, DayRange } from '../../lib/series';
import type { WeightEntry } from './types';

/** Storage contract for weight. A day can hold several entries; all are kept. */
export interface WeightRepository {
  /** Newest first by `recordedAt`, at most `limit` entries. */
  getRecentEntries(limit: number): Promise<WeightEntry[]>;
  /** Inserts the entry, or updates the value of the entry with the same id. */
  saveEntry(entry: WeightEntry): Promise<void>;
  deleteEntry(id: string): Promise<void>;
  /** The day's latest weight in kilograms, per day that has entries, oldest first. */
  getDailyValues(range: DayRange): Promise<DailyValue[]>;
}
