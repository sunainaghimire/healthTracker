const MS_PER_MINUTE = 60 * 1000;

export const WATER_MIN_ML = 1;
export const WATER_MAX_ML = 5000;
export const WATER_DEFAULT_GOAL_ML = 2000;
/** Bounds for an editable goal. Not from the product spec; chosen to reject typos, not to advise. */
export const WATER_GOAL_MIN_ML = 250;
export const WATER_GOAL_MAX_ML = 10000;
export const WATER_QUICK_ADD_AMOUNTS_ML: readonly number[] = [250, 500];
/** Quick-add sizes shown for fluid ounces; converted to ml when saved. */
export const WATER_QUICK_ADD_FL_OZ: readonly number[] = [8, 16];
/** Amount offered by the reminder alert's primary action. */
export const WATER_REMINDER_LOG_AMOUNT_ML = 250;

export const WATER_REMINDER_INTERVAL_MS = 60 * MS_PER_MINUTE;
export const UNDO_WINDOW_MS = 5000;
