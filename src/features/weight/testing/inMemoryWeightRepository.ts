import type { WeightRepository } from '../repository';
import type { WeightEntry } from '../types';

export type InMemoryWeightRepository = WeightRepository & {
  /** Current stored entries, for assertions. */
  readonly entries: readonly WeightEntry[];
};

/** Test double for WeightRepository. Mirrors the SQLite behavior without a native database. */
export function createInMemoryWeightRepository(
  initialEntries: WeightEntry[] = [],
): InMemoryWeightRepository {
  let entries = [...initialEntries];

  return {
    get entries() {
      return entries;
    },
    getRecentEntries: async limit =>
      [...entries].sort((a, b) => b.recordedAt.localeCompare(a.recordedAt)).slice(0, limit),
    saveEntry: async entry => {
      entries = [...entries.filter(existing => existing.id !== entry.id), entry];
    },
    deleteEntry: async id => {
      entries = entries.filter(entry => entry.id !== id);
    },
  };
}
