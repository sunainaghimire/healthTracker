import type { MoodLevel } from './types';

export const MOOD_MIN = 1;
export const MOOD_MAX = 5;
/** Longest allowed note, in characters (from the mood-log breakdown). */
export const MOOD_NOTE_MAX_LENGTH = 280;
export const MOOD_LEVELS: readonly MoodLevel[] = [1, 2, 3, 4, 5];
