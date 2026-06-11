/** User-facing strings for reminders. Notification text never contains health values or guilt. */
export const reminderStrings = {
  waterTitle: 'Time for a glass of water?',
  waterBody: 'A quick sip is just one tap away.',
  weighInTitle: 'Weigh-in time',
  weighInBody: 'Log your weight if you would like to.',
  bedtimeTitle: 'Winding down',
  bedtimeBody: 'It may be a good time to get ready for bed.',

  sectionTitle: 'Reminders',
  channelName: 'Reminders',
  hint: 'Reminders are off until you turn them on. They are gentle nudges, never pressure.',
  water: 'Water',
  weighIn: 'Weigh-in',
  bedtime: 'Bedtime',

  hourLabel: (hour: number): string =>
    new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).format(new Date(2000, 0, 1, hour)),
  waterSummary: (start: string, end: string, interval: number): string =>
    `Every ${interval} ${interval === 1 ? 'hour' : 'hours'} from ${start} to ${end}`,
  weighInSummary: (days: string, time: string): string => `${days} at ${time}`,
  bedtimeSummary: (time: string): string => `Every day at ${time}`,
  noDays: 'No days chosen',

  toggleAccessibilityLabel: (name: string): string => `${name} reminder`,
  start: 'Start',
  end: 'End',
  every: 'Every',
  at: 'At',
  decrease: (label: string): string => `Earlier ${label}`,
  increase: (label: string): string => `Later ${label}`,
  dayAccessibilityLabel: (day: string): string => `Remind on ${day}`,

  cappedNote: 'Some water reminders were left out to stay within 8 reminders a day.',
  invalidWater: 'The end time must be after the start time.',
  permissionTitle: 'Allow notifications?',
  permissionMessage:
    'HealthTracker needs your permission to show reminders. They are optional and you can turn them off any time.',
  permissionContinue: 'Continue',
  permissionNotNow: 'Not now',
  deniedNote:
    'Notifications are turned off for this app. You can allow them in your phone settings; your reminder choices are kept.',
  saveFailed: 'That did not save. Please try again.',
};
