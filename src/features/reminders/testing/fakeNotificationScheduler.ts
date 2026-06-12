import type { NotificationScheduler } from '../scheduler';
import type { PermissionStatus, ScheduledReminder } from '../types';

export type FakeNotificationScheduler = NotificationScheduler & {
  /** What is currently scheduled, for assertions. */
  readonly scheduled: readonly ScheduledReminder[];
  permission: PermissionStatus;
  /** What the permission dialog answers when requested. */
  willGrant: boolean;
  /** How many times the permission dialog was requested. */
  requestCount: number;
};

/** Test double for NotificationScheduler. It schedules nothing for real. */
export function createFakeNotificationScheduler(
  permission: PermissionStatus = 'undetermined',
): FakeNotificationScheduler {
  const state = { scheduled: [] as ScheduledReminder[], permission, willGrant: true, requestCount: 0 };
  return {
    get scheduled() {
      return state.scheduled;
    },
    get permission() {
      return state.permission;
    },
    set permission(value: PermissionStatus) {
      state.permission = value;
    },
    get willGrant() {
      return state.willGrant;
    },
    set willGrant(value: boolean) {
      state.willGrant = value;
    },
    get requestCount() {
      return state.requestCount;
    },
    getPermission: async () => state.permission,
    requestPermission: async () => {
      state.requestCount += 1;
      state.permission = state.willGrant ? 'granted' : 'denied';
      return state.willGrant;
    },
    replaceAll: async reminders => {
      state.scheduled = [...reminders];
    },
    cancelAll: async () => {
      state.scheduled = [];
    },
  };
}
