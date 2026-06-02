import { useEffect, useRef } from 'react';
import { Alert } from 'react-native';
import { en } from '../../../i18n/en';
import type { UnitSystem } from '../../../lib/units';
import {
  WATER_REMINDER_INTERVAL_MS,
  WATER_REMINDER_LOG_AMOUNT_ML,
} from '../constants';
import { formatWaterAmount } from '../services/waterFormat';

type Options = {
  isEnabled: boolean;
  unitSystem: UnitSystem;
  onLogWater: (amountMl: number) => void;
};

function showReminderAlert(
  logLabel: string,
  onLog: () => void,
  onClose: () => void,
): void {
  Alert.alert(
    en.water.reminderTitle,
    en.water.reminderMessage,
    [
      { text: en.water.reminderDismiss, style: 'cancel', onPress: onClose },
      {
        text: logLabel,
        onPress: () => {
          onClose();
          onLog();
        },
      },
    ],
    { cancelable: true, onDismiss: onClose },
  );
}

/**
 * Shows an in-app alert on a fixed interval while the app is open.
 * Off unless `isEnabled`; never stacks a second alert on top of an open one.
 */
export function useWaterReminder({ isEnabled, unitSystem, onLogWater }: Options): void {
  const onLogWaterRef = useRef(onLogWater);
  const logLabelRef = useRef('');

  useEffect(() => {
    onLogWaterRef.current = onLogWater;
    logLabelRef.current = en.water.reminderLog(
      formatWaterAmount(WATER_REMINDER_LOG_AMOUNT_ML, unitSystem),
    );
  });

  useEffect(() => {
    if (!isEnabled) {
      return undefined;
    }
    let isAlertOpen = false;
    const intervalId = setInterval(() => {
      if (isAlertOpen) {
        return;
      }
      isAlertOpen = true;
      showReminderAlert(
        logLabelRef.current,
        () => onLogWaterRef.current(WATER_REMINDER_LOG_AMOUNT_ML),
        () => {
          isAlertOpen = false;
        },
      );
    }, WATER_REMINDER_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [isEnabled]);
}
