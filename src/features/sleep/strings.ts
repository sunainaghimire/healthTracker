export const sleepStrings = {
  title: 'Sleep',
  /** Short form, for example "7h 30m". */
  durationShort: (hours: string, minutes: string): string => `${hours}h ${minutes}m`,
  durationHoursOnlyShort: (hours: string): string => `${hours}h`,
  durationMinutesOnlyShort: (minutes: string): string => `${minutes}m`,
  /** Spoken form, for example "7 hours 30 minutes". */
  durationSpoken: (hours: number, minutes: number): string => {
    const hourText = `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
    const minuteText = `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
    if (hours === 0) {
      return minuteText;
    }
    return minutes === 0 ? hourText : `${hourText} ${minuteText}`;
  },
  progress: (total: string, goal: string): string => `${total} of ${goal}`,
  progressAccessibilityLabel: (total: string, goal: string): string =>
    `Slept ${total} of a ${goal} goal`,
  goalReached: 'Goal reached',
  emptyHint: 'No sleep logged yet today. Tap the button to add last night.',
  logButton: 'Log sleep',
  logAccessibilityLabel: "Log today's sleep",
  addTitle: 'Log sleep',
  editTitle: 'Edit sleep',
  hoursLabel: 'Hours slept',
  minutesLabel: 'Minutes slept',
  hoursUnit: 'h',
  minutesUnit: 'm',
  sessionsTitle: "Today's sleep",
  editSessionAccessibilityLabel: (duration: string, time: string): string =>
    `Edit ${duration} of sleep logged at ${time}`,
  invalidBetween: (min: string, max: string): string =>
    `Please enter a sleep time between ${min} and ${max}, with minutes from 0 to 59.`,
  invalidGoalBetween: (min: string, max: string): string =>
    `Please enter a goal between ${min} and ${max}, with minutes from 0 to 59.`,
  editGoal: 'Edit goal',
  editGoalAccessibilityLabel: 'Edit daily sleep goal',
  goalTitle: 'Daily sleep goal',
  goalHoursLabel: 'Goal hours',
  goalMinutesLabel: 'Goal minutes',
  sourceHealthKit: 'Imported from Apple Health',
  sourceHealthConnect: 'Imported from Health Connect',
};
