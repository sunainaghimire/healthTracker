import { toLocalDateString } from '../../../lib/date';
import { validateSleep } from '../../sleep';
import { validateSteps } from '../../steps';
import { MS_PER_MINUTE_VALUE, SLEEP_SESSION_GAP_MS } from '../constants';
import type { SleepInterval, SleepSession, StepsDay } from '../types';

/** Drops anything the health store returned that is not a whole step count in range. Never trust a boundary. */
export function keepValidStepsDays(days: readonly StepsDay[]): StepsDay[] {
  return days.filter(
    day => /^\d{4}-\d{2}-\d{2}$/.test(day.localDate) && validateSteps(Math.round(day.steps)).isValid,
  ).map(day => ({ localDate: day.localDate, steps: Math.round(day.steps) }));
}

type Span = { start: number; end: number };

function toSpans(intervals: readonly SleepInterval[]): Span[] {
  return intervals
    .map(interval => ({ start: Date.parse(interval.start), end: Date.parse(interval.end) }))
    .filter(span => Number.isFinite(span.start) && Number.isFinite(span.end) && span.end > span.start)
    .sort((first, second) => first.start - second.start);
}

/** Merges overlapping stretches, so two apps reporting the same night are not counted twice. */
export function mergeSpans(spans: readonly Span[]): Span[] {
  const merged: Span[] = [];
  for (const span of spans) {
    const last = merged[merged.length - 1];
    if (last !== undefined && span.start <= last.end) {
      last.end = Math.max(last.end, span.end);
    } else {
      merged.push({ ...span });
    }
  }
  return merged;
}

/**
 * Turns asleep stretches into nights. Overlaps are merged, a gap of three hours or more starts a new night,
 * and a night belongs to the day you woke up. Only nights the sleep log would accept are kept.
 */
export function buildSleepSessions(intervals: readonly SleepInterval[]): SleepSession[] {
  const nights: { spans: Span[] }[] = [];
  for (const span of mergeSpans(toSpans(intervals))) {
    const night = nights[nights.length - 1];
    const lastSpan = night?.spans[night.spans.length - 1];
    if (night !== undefined && lastSpan !== undefined && span.start - lastSpan.end < SLEEP_SESSION_GAP_MS) {
      night.spans.push(span);
    } else {
      nights.push({ spans: [span] });
    }
  }

  return nights.flatMap(({ spans }) => {
    const minutes = Math.round(
      spans.reduce((sum, span) => sum + (span.end - span.start), 0) / MS_PER_MINUTE_VALUE,
    );
    const endedAt = new Date(spans[spans.length - 1].end);
    const startedAt = new Date(spans[0].start);
    return validateSleep(minutes).isValid
      ? [
          {
            externalId: `sleep-${startedAt.toISOString()}`,
            localDate: toLocalDateString(endedAt),
            minutes,
            endedAt: endedAt.toISOString(),
          },
        ]
      : [];
  });
}
