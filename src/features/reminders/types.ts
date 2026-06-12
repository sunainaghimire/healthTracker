/** Weekday as the notification system numbers it: 1 is Sunday, 2 is Monday, up to 7 for Saturday. */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type ReminderKind = 'water' | 'weighIn' | 'bedtime';

/** Repeating water reminders between a start and an end hour (local time, whole hours). */
export type WaterReminderConfig = {
  isEnabled: boolean;
  startHour: number;
  endHour: number;
  intervalHours: number;
};

/** Weigh-in on chosen weekdays at one hour. */
export type WeighInReminderConfig = {
  isEnabled: boolean;
  weekdays: Weekday[];
  hour: number;
};

export type BedtimeReminderConfig = {
  isEnabled: boolean;
  hour: number;
};

export type ReminderConfig = {
  water: WaterReminderConfig;
  weighIn: WeighInReminderConfig;
  bedtime: BedtimeReminderConfig;
};

/** One notification the app asks the system to deliver. `id` is stable so a reschedule never duplicates it. */
export type ScheduledReminder = {
  id: string;
  kind: ReminderKind;
  hour: number;
  minute: number;
  /** Set for weekly reminders; absent means every day. */
  weekday?: Weekday;
};

export type PermissionStatus = 'granted' | 'denied' | 'undetermined';
