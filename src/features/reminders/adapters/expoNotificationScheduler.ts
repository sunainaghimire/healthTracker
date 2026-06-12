import { Platform } from 'react-native';
import type { NotificationScheduler } from '../scheduler';
import { reminderStrings } from '../strings';
import type { PermissionStatus, ReminderKind, ScheduledReminder } from '../types';

const ANDROID_CHANNEL_ID = 'reminders';

type ExpoNotifications = typeof import('expo-notifications');

/** The native module is loaded on first use, so importing this file never touches it (tests, web). */
let loaded: Promise<ExpoNotifications> | null = null;
function loadNotifications(): Promise<ExpoNotifications> {
  loaded ??= import('expo-notifications');
  return loaded;
}

function toStatus(status: string): PermissionStatus {
  return status === 'granted' || status === 'denied' ? status : 'undetermined';
}

const COPY: Record<ReminderKind, { title: string; body: string }> = {
  water: { title: reminderStrings.waterTitle, body: reminderStrings.waterBody },
  weighIn: { title: reminderStrings.weighInTitle, body: reminderStrings.weighInBody },
  bedtime: { title: reminderStrings.bedtimeTitle, body: reminderStrings.bedtimeBody },
};

async function ensureAndroidChannel(notifications: ExpoNotifications): Promise<void> {
  if (Platform.OS === 'android') {
    await notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: reminderStrings.channelName,
      importance: notifications.AndroidImportance.DEFAULT,
    });
  }
}

/** Local notifications through expo-notifications. Notification text never contains health values. */
export function createExpoNotificationScheduler(): NotificationScheduler {
  return {
    getPermission: async () => {
      const notifications = await loadNotifications();
      return toStatus((await notifications.getPermissionsAsync()).status);
    },

    requestPermission: async () => {
      const notifications = await loadNotifications();
      await ensureAndroidChannel(notifications);
      return (await notifications.requestPermissionsAsync()).granted;
    },

    replaceAll: async (reminders: readonly ScheduledReminder[]) => {
      const notifications = await loadNotifications();
      await ensureAndroidChannel(notifications);
      await notifications.cancelAllScheduledNotificationsAsync();
      const { SchedulableTriggerInputTypes: TriggerType } = notifications;
      for (const reminder of reminders) {
        await notifications.scheduleNotificationAsync({
          identifier: reminder.id,
          content: COPY[reminder.kind],
          trigger:
            reminder.weekday === undefined
              ? {
                  type: TriggerType.DAILY,
                  hour: reminder.hour,
                  minute: reminder.minute,
                  channelId: ANDROID_CHANNEL_ID,
                }
              : {
                  type: TriggerType.WEEKLY,
                  weekday: reminder.weekday,
                  hour: reminder.hour,
                  minute: reminder.minute,
                  channelId: ANDROID_CHANNEL_ID,
                },
        });
      }
    },

    cancelAll: async () => {
      const notifications = await loadNotifications();
      await notifications.cancelAllScheduledNotificationsAsync();
    },
  };
}
