import { getDeviceTimezone } from '../../../lib/date';
import { createClientId } from '../../../lib/id';
import { MOOD_MAX, MOOD_MIN, MOOD_NOTE_MAX_LENGTH } from '../constants';
import type { MoodEntry, MoodLevel, MoodValidation } from '../types';

export function isMoodLevel(value: number): value is MoodLevel {
  return Number.isInteger(value) && value >= MOOD_MIN && value <= MOOD_MAX;
}

/** Empty or whitespace-only notes become null; otherwise the text is kept as typed. */
export function normalizeNote(note: string | null): string | null {
  if (note === null || note.trim().length === 0) {
    return null;
  }
  return note;
}

/** A mood is a whole number from 1 to 5; a note is at most 280 characters. */
export function validateMood(mood: number, note: string | null): MoodValidation {
  if (!isMoodLevel(mood)) {
    return { isValid: false, reason: 'mood_out_of_range' };
  }
  const normalized = normalizeNote(note);
  if (normalized !== null && normalized.length > MOOD_NOTE_MAX_LENGTH) {
    return { isValid: false, reason: 'note_too_long' };
  }
  return { isValid: true, mood, note: normalized };
}

/** Builds the day's mood. Editing keeps the existing entry's id so the row is updated in place. */
export function createMoodEntry(
  mood: MoodLevel,
  note: string | null,
  localDate: string,
  now: Date,
  existingId?: string,
): MoodEntry {
  return {
    id: existingId ?? createClientId(now),
    type: 'mood',
    value: mood,
    note,
    recordedAt: now.toISOString(),
    localDate,
    timezone: getDeviceTimezone(),
    source: 'manual',
  };
}

/** Picks the mood to show when a day has more than one entry: the latest wins. */
export function resolveDayEntry(entries: readonly MoodEntry[]): MoodEntry | null {
  return entries.reduce<MoodEntry | null>(
    (latest, entry) => (latest === null || entry.recordedAt > latest.recordedAt ? entry : latest),
    null,
  );
}
