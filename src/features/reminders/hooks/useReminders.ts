import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { logger } from '../../../lib/logger';
import { useSettingsRepository } from '../../settings';
import { DEFAULT_REMINDER_CONFIG } from '../constants';
import { useNotificationScheduler } from '../scheduler';
import {
  buildSchedule,
  capWaterHours,
  isValidWaterConfig,
  parseReminderConfig,
} from '../services/reminderSchedule';
import { reminderStrings } from '../strings';
import type { PermissionStatus, ReminderConfig } from '../types';

export type RemindersState =
  | { status: 'loading' }
  | { status: 'error' }
  | {
      status: 'ready';
      config: ReminderConfig;
      permission: PermissionStatus;
      /** True when some water reminders are left out to stay within the daily limit. */
      wasCapped: boolean;
    };

export type ChangeResult = 'saved' | 'invalid' | 'denied' | 'failed';

export type Reminders = {
  state: RemindersState;
  /** Applies a change: saves it and reschedules. Asks for permission only when something is switched on. */
  change: (update: (config: ReminderConfig) => ReminderConfig) => Promise<ChangeResult>;
  /** Loads the saved settings again, for example after an error. */
  reload: () => void;
};

function isAnyEnabled(config: ReminderConfig): boolean {
  return config.water.isEnabled || config.weighIn.isEnabled || config.bedtime.isEnabled;
}

function isNewlyEnabled(before: ReminderConfig, after: ReminderConfig): boolean {
  return (
    (!before.water.isEnabled && after.water.isEnabled) ||
    (!before.weighIn.isEnabled && after.weighIn.isEnabled) ||
    (!before.bedtime.isEnabled && after.bedtime.isEnabled)
  );
}

/** Explains why permission is needed before the system dialog appears. Resolves to whether to continue. */
function confirmPermissionRequest(): Promise<boolean> {
  return new Promise(resolve => {
    Alert.alert(
      reminderStrings.permissionTitle,
      reminderStrings.permissionMessage,
      [
        { text: reminderStrings.permissionNotNow, style: 'cancel', onPress: () => resolve(false) },
        { text: reminderStrings.permissionContinue, onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

/** The reminder settings, saved locally and mirrored into the system's scheduled notifications. */
export function useReminders(): Reminders {
  const settings = useSettingsRepository();
  const scheduler = useNotificationScheduler();
  const [state, setState] = useState<RemindersState>({ status: 'loading' });
  const [reloadCount, setReloadCount] = useState(0);
  const latest = useRef<RemindersState>(state);
  latest.current = state;

  useEffect(() => {
    let isCancelled = false;
    setState({ status: 'loading' });
    Promise.all([settings.getReminderConfigJson(), scheduler.getPermission()]).then(
      ([json, permission]) => {
        if (!isCancelled) {
          const config = parseReminderConfig(json, DEFAULT_REMINDER_CONFIG);
          setState({ status: 'ready', config, permission, wasCapped: capWaterHours(config).wasCapped });
        }
      },
      () => {
        logger.error('Failed to load the reminder settings');
        if (!isCancelled) {
          setState({ status: 'error' });
        }
      },
    );
    return () => {
      isCancelled = true;
    };
  }, [settings, scheduler, reloadCount]);

  const change = useCallback(
    async (update: (config: ReminderConfig) => ReminderConfig): Promise<ChangeResult> => {
      const current = latest.current;
      if (current.status !== 'ready') {
        return 'failed';
      }
      const next = update(current.config);
      if (next.water.isEnabled && !isValidWaterConfig(next.water)) {
        return 'invalid';
      }

      let permission = current.permission;
      if (isNewlyEnabled(current.config, next) && permission !== 'granted') {
        try {
          const shouldAsk = permission === 'undetermined' ? await confirmPermissionRequest() : false;
          const isGranted = shouldAsk ? await scheduler.requestPermission() : false;
          permission = isGranted ? 'granted' : 'denied';
        } catch {
          logger.error('Failed to ask for notification permission');
          return 'failed';
        }
        if (permission !== 'granted') {
          setState({ ...current, permission });
          return 'denied';
        }
      }

      try {
        await settings.setReminderConfigJson(JSON.stringify(next));
        await scheduler.replaceAll(isAnyEnabled(next) ? buildSchedule(next) : []);
      } catch {
        logger.error('Failed to save the reminder settings');
        return 'failed';
      }
      setState({ status: 'ready', config: next, permission, wasCapped: capWaterHours(next).wasCapped });
      return 'saved';
    },
    [settings, scheduler],
  );

  const reload = useCallback((): void => setReloadCount(count => count + 1), []);

  return { state, change, reload };
}
