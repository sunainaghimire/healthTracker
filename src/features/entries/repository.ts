import type { UnitSystem } from '../../lib/units';
import type { DailyTotal, DateRange, WaterEntry } from './types';

/**
 * Storage contract for water data. The UI and hooks depend on this interface;
 * SQLite is one implementation, and tests use an in-memory one.
 */
export interface WaterRepository {
  /** Idempotent: adding an entry whose id already exists changes nothing. */
  addEntry(entry: WaterEntry): Promise<void>;
  updateEntryAmount(id: string, amountMl: number): Promise<void>;
  deleteEntry(id: string): Promise<void>;
  /** Entries for one local day, oldest first. */
  getEntriesForDate(localDate: string): Promise<WaterEntry[]>;
  /** One total per day that has entries, oldest first. Days without entries are omitted. */
  getDailyTotals(range: DateRange): Promise<DailyTotal[]>;
  /** The user's daily goal in millilitres, or null if they have not set one. */
  getGoalMl(): Promise<number | null>;
  setGoalMl(targetMl: number): Promise<void>;
  /** The chosen display units, or null if the user never chose (use the device default). */
  getUnitSystem(): Promise<UnitSystem | null>;
  setUnitSystem(system: UnitSystem): Promise<void>;
}
