import type { UnitSystem } from '../../../lib/units';
import type { WaterRepository } from '../repository';
import type { DailyTotal, WaterEntry } from '../types';

type Options = {
  entries?: WaterEntry[];
  goalMl?: number | null;
  /** Defaults to 'metric' so tests do not depend on the machine's locale. Pass null for "never chosen". */
  unitSystem?: UnitSystem | null;
};

export type InMemoryWaterRepository = WaterRepository & {
  /** Current stored entries, for assertions. */
  readonly entries: readonly WaterEntry[];
  /** While true, reads reject. */
  failReads: boolean;
  /** While true, writes reject. */
  failWrites: boolean;
};

function sumByDate(entries: readonly WaterEntry[]): DailyTotal[] {
  const totals = new Map<string, number>();
  for (const entry of entries) {
    totals.set(entry.localDate, (totals.get(entry.localDate) ?? 0) + entry.value);
  }
  return [...totals.entries()]
    .sort(([first], [second]) => first.localeCompare(second))
    .map(([localDate, totalMl]) => ({ localDate, totalMl }));
}

/** Test double for WaterRepository. Mirrors the SQLite behavior without a native database. */
export function createInMemoryWaterRepository(options: Options = {}): InMemoryWaterRepository {
  let entries = [...(options.entries ?? [])];
  let goalMl = options.goalMl ?? null;
  let unitSystem: UnitSystem | null = options.unitSystem === undefined ? 'metric' : options.unitSystem;
  const state = { failReads: false, failWrites: false };

  const guard = (kind: 'read' | 'write'): void => {
    if (kind === 'read' ? state.failReads : state.failWrites) {
      throw new Error(`in-memory ${kind} failure`);
    }
  };

  return {
    get entries() {
      return entries;
    },
    get failReads() {
      return state.failReads;
    },
    set failReads(value: boolean) {
      state.failReads = value;
    },
    get failWrites() {
      return state.failWrites;
    },
    set failWrites(value: boolean) {
      state.failWrites = value;
    },
    addEntry: async entry => {
      guard('write');
      if (!entries.some(existing => existing.id === entry.id)) {
        entries = [...entries, entry];
      }
    },
    updateEntryAmount: async (id, amountMl) => {
      guard('write');
      entries = entries.map(entry => (entry.id === id ? { ...entry, value: amountMl } : entry));
    },
    deleteEntry: async id => {
      guard('write');
      entries = entries.filter(entry => entry.id !== id);
    },
    getEntriesForDate: async localDate => {
      guard('read');
      return entries
        .filter(entry => entry.localDate === localDate)
        .sort((first, second) => first.recordedAt.localeCompare(second.recordedAt));
    },
    getDailyTotals: async ({ startDate, endDate }) => {
      guard('read');
      return sumByDate(
        entries.filter(entry => entry.localDate >= startDate && entry.localDate <= endDate),
      );
    },
    getGoalMl: async () => {
      guard('read');
      return goalMl;
    },
    setGoalMl: async targetMl => {
      guard('write');
      goalMl = targetMl;
    },
    getUnitSystem: async () => {
      guard('read');
      return unitSystem;
    },
    setUnitSystem: async system => {
      guard('write');
      unitSystem = system;
    },
  };
}
