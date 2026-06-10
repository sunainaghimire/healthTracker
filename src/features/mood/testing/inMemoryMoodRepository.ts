import { latestValuePerDay } from '../../../lib/series';
import type { MoodRepository } from '../repository';
import { resolveDayEntry } from '../services/moodService';
import type { MoodEntry } from '../types';

type Options = {
  entries?: MoodEntry[];
};

export type InMemoryMoodRepository = MoodRepository & {
  /** Current stored entries, for assertions. */
  readonly entries: readonly MoodEntry[];
};

/** Test double for MoodRepository. Mirrors the SQLite behavior without a native database. */
export function createInMemoryMoodRepository(options: Options = {}): InMemoryMoodRepository {
  let entries = [...(options.entries ?? [])];

  return {
    get entries() {
      return entries;
    },
    getEntryForDate: async localDate =>
      resolveDayEntry(entries.filter(entry => entry.localDate === localDate)),
    saveDayEntry: async entry => {
      entries = [...entries.filter(existing => existing.localDate !== entry.localDate), entry];
    },
    getDailyValues: async range => latestValuePerDay(entries, range),
    deleteEntry: async id => {
      entries = entries.filter(entry => entry.id !== id);
    },
  };
}
