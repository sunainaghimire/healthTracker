import { latestValuePerDay } from '../../../lib/series';
import type { StepsRepository } from '../repository';
import { resolveDayEntry } from '../services/stepsService';
import type { StepsEntry } from '../types';

type Options = {
  entries?: StepsEntry[];
  goal?: number | null;
};

export type InMemoryStepsRepository = StepsRepository & {
  /** Current stored entries, for assertions. */
  readonly entries: readonly StepsEntry[];
};

/** Test double for StepsRepository. Mirrors the SQLite behavior without a native database. */
export function createInMemoryStepsRepository(options: Options = {}): InMemoryStepsRepository {
  let entries = [...(options.entries ?? [])];
  let goal = options.goal ?? null;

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
    getGoal: async () => goal,
    setGoal: async steps => {
      goal = steps;
    },
  };
}
