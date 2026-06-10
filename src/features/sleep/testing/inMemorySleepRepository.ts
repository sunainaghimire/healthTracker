import { sumValuePerDay } from '../../../lib/series';
import type { SleepRepository } from '../repository';
import { sortSleepEntries } from '../services/sleepService';
import type { SleepEntry } from '../types';

type Options = {
  entries?: SleepEntry[];
  goal?: number | null;
};

export type InMemorySleepRepository = SleepRepository & {
  /** Current stored entries, for assertions. */
  readonly entries: readonly SleepEntry[];
};

/** Test double for SleepRepository. Mirrors the SQLite behavior without a native database. */
export function createInMemorySleepRepository(options: Options = {}): InMemorySleepRepository {
  let entries = [...(options.entries ?? [])];
  let goal = options.goal ?? null;

  return {
    get entries() {
      return entries;
    },
    getEntriesForDate: async localDate =>
      sortSleepEntries(entries.filter(entry => entry.localDate === localDate)),
    saveEntry: async entry => {
      entries = [...entries.filter(existing => existing.id !== entry.id), entry];
    },
    getDailyValues: async range => sumValuePerDay(entries, range),
    deleteEntry: async id => {
      entries = entries.filter(entry => entry.id !== id);
    },
    getGoal: async () => goal,
    setGoal: async minutes => {
      goal = minutes;
    },
  };
}
