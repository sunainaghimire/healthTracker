/** One day's value for a metric, in its canonical unit (steps, minutes, kilograms or a mood level). */
export type DailyValue = {
  /** `YYYY-MM-DD`. */
  localDate: string;
  value: number;
};

/** Inclusive range of local calendar days, both `YYYY-MM-DD`. */
export type DayRange = {
  startDate: string;
  endDate: string;
};

type DatedValue = { localDate: string; value: number; recordedAt: string };

function inRange(localDate: string, { startDate, endDate }: DayRange): boolean {
  return localDate >= startDate && localDate <= endDate;
}

function sortByDate(values: DailyValue[]): DailyValue[] {
  return values.sort((first, second) => first.localDate.localeCompare(second.localDate));
}

/** The latest entry of each day inside the range, oldest day first. Used by the in-memory test doubles. */
export function latestValuePerDay(entries: readonly DatedValue[], range: DayRange): DailyValue[] {
  const latest = new Map<string, DatedValue>();
  for (const entry of entries.filter(item => inRange(item.localDate, range))) {
    const current = latest.get(entry.localDate);
    if (current === undefined || entry.recordedAt >= current.recordedAt) {
      latest.set(entry.localDate, entry);
    }
  }
  return sortByDate([...latest.values()].map(({ localDate, value }) => ({ localDate, value })));
}

/** The sum of each day's entries inside the range, oldest day first. Used by the in-memory test doubles. */
export function sumValuePerDay(entries: readonly DatedValue[], range: DayRange): DailyValue[] {
  const totals = new Map<string, number>();
  for (const entry of entries.filter(item => inRange(item.localDate, range))) {
    totals.set(entry.localDate, (totals.get(entry.localDate) ?? 0) + entry.value);
  }
  return sortByDate([...totals.entries()].map(([localDate, value]) => ({ localDate, value })));
}
