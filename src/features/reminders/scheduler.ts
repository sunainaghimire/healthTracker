import { createContext, useContext } from 'react';
import { createExpoNotificationScheduler } from './adapters/expoNotificationScheduler';
import type { PermissionStatus, ScheduledReminder } from './types';

/** What the app needs from the system's notification service, so it can be swapped in tests. */
export interface NotificationScheduler {
  getPermission(): Promise<PermissionStatus>;
  /** Shows the system permission dialog. Resolves to whether notifications are now allowed. */
  requestPermission(): Promise<boolean>;
  /** Cancels everything scheduled before, then schedules exactly these. */
  replaceAll(reminders: readonly ScheduledReminder[]): Promise<void>;
  cancelAll(): Promise<void>;
}

const defaultScheduler = createExpoNotificationScheduler();

const NotificationSchedulerContext = createContext<NotificationScheduler>(defaultScheduler);

export const NotificationSchedulerProvider = NotificationSchedulerContext.Provider;

/** The notification service for the running app (Expo notifications unless a provider replaces it). */
export function useNotificationScheduler(): NotificationScheduler {
  return useContext(NotificationSchedulerContext);
}
