/** User-facing strings for health sync. Clear about what is read and why; no medical claims. */
export const healthSyncStrings = {
  sectionTitle: 'Health data',
  storeNameHealthKit: 'Apple Health',
  storeNameHealthConnect: 'Health Connect',
  explanation: (store: string): string =>
    `HealthTracker can read your steps and sleep from ${store} so you do not have to enter them by hand. It only reads, never writes, and everything stays on this device. Manual entry always works.`,
  unavailable: 'Health data is not available on this device. You can still enter everything by hand.',

  connect: (store: string): string => `Connect ${store}`,
  connectAccessibilityLabel: (store: string): string => `Connect to ${store} to import steps and sleep`,
  disconnect: 'Disconnect',
  disconnectAccessibilityLabel: 'Stop importing health data',
  disconnectedNote: 'Imports stopped. Data already imported stays until you delete it.',
  syncNow: 'Sync now',
  syncNowAccessibilityLabel: 'Import steps and sleep now',
  syncing: 'Syncing…',
  syncFailed: 'The last sync did not finish. It will try again.',
  deniedNote: (store: string): string =>
    `${store} did not allow reading. You can change this in ${store} or your phone settings; nothing else is affected.`,
  connected: (store: string): string => `Connected to ${store}`,
  lastSync: (when: string): string => `Last synced ${when}`,
  neverSynced: 'Not synced yet',
  resultSummary: (steps: number, sleep: number): string =>
    `Imported ${steps} ${steps === 1 ? 'day' : 'days'} of steps and ${sleep} ${sleep === 1 ? 'night' : 'nights'} of sleep.`,
  editedDaysNote: 'Days you entered by hand are kept as you entered them.',
  switchLabel: (store: string): string => `Import from ${store}`,

  onboardingTitle: 'Optional: connect your health data',
  onboardingNotificationsTitle: 'Reminders',
  onboardingNotificationsBody:
    'If you would like gentle reminders, allow notifications. You choose which reminders to turn on in Settings.',
  onboardingAllowNotifications: 'Allow notifications',
  onboardingNotificationsDone: 'Notifications allowed',
  onboardingNotificationsDenied: 'No problem. You can allow them later in your phone settings.',
  onboardingHealthTitle: 'Steps and sleep',
  onboardingHealthDone: 'Health data connected',
  onboardingHealthDenied: 'No problem. You can connect any time in Settings.',
};
