import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { en } from '../../../i18n/en';
import type { SleepDurationModalProps } from '../components/SleepDurationModal';
import {
  getInvalidSleepGoalMessage,
  getInvalidSleepMessage,
  parseDurationInput,
  toDurationInputTexts,
} from '../services/sleepFormat';
import { sleepStrings } from '../strings';
import type { SleepEntry } from '../types';
import type { SaveSleepResult, SleepLog } from './useSleepLog';

type DialogState =
  | { kind: 'closed' }
  | { kind: 'add' }
  | { kind: 'edit'; entry: SleepEntry }
  | { kind: 'goal'; currentGoal: number };

const CLOSED: DialogState = { kind: 'closed' };

type SleepDialog = {
  modalProps: SleepDurationModalProps;
  /** Opens the dialog to add a session. */
  openAdd: () => void;
  openEdit: (entry: SleepEntry) => void;
  openGoal: (currentGoal: number) => void;
};

function getInvalidMessage(dialog: DialogState): string {
  return dialog.kind === 'goal' ? getInvalidSleepGoalMessage() : getInvalidSleepMessage();
}

type DialogTexts = Pick<
  SleepDurationModalProps,
  'title' | 'hoursLabel' | 'minutesLabel' | 'initialTexts'
>;

function getTexts(dialog: DialogState): DialogTexts {
  switch (dialog.kind) {
    case 'goal':
      return {
        title: sleepStrings.goalTitle,
        hoursLabel: sleepStrings.goalHoursLabel,
        minutesLabel: sleepStrings.goalMinutesLabel,
        initialTexts: toDurationInputTexts(dialog.currentGoal),
      };
    case 'edit':
      return {
        title: sleepStrings.editTitle,
        hoursLabel: sleepStrings.hoursLabel,
        minutesLabel: sleepStrings.minutesLabel,
        initialTexts: toDurationInputTexts(dialog.entry.value),
      };
    default:
      return {
        title: sleepStrings.addTitle,
        hoursLabel: sleepStrings.hoursLabel,
        minutesLabel: sleepStrings.minutesLabel,
        initialTexts: toDurationInputTexts(null),
      };
  }
}

function getFailureMessage(dialog: DialogState, result: SaveSleepResult): string | null {
  if (result.isSaved) {
    return null;
  }
  return result.reason === 'out_of_range' ? getInvalidMessage(dialog) : en.errors.saveFailed;
}

/** Drives the one sleep dialog: add a session, edit or delete one, or change the daily goal. */
export function useSleepDialog(log: SleepLog): SleepDialog {
  const [dialog, setDialog] = useState<DialogState>(CLOSED);
  const { saveSleep, setGoal, deleteSleep } = log;

  const close = useCallback((): void => setDialog(CLOSED), []);
  const openAdd = useCallback((): void => setDialog({ kind: 'add' }), []);
  const openEdit = useCallback((entry: SleepEntry): void => setDialog({ kind: 'edit', entry }), []);
  const openGoal = useCallback(
    (currentGoal: number): void => setDialog({ kind: 'goal', currentGoal }),
    [],
  );

  const submit = useCallback(
    async (hoursText: string, minutesText: string): Promise<string | null> => {
      const minutes = parseDurationInput(hoursText, minutesText);
      if (minutes === null) {
        return getInvalidMessage(dialog);
      }
      let result: SaveSleepResult;
      if (dialog.kind === 'goal') {
        result = await setGoal(minutes);
      } else {
        result = await saveSleep(minutes, dialog.kind === 'edit' ? dialog.entry : undefined);
      }
      if (result.isSaved) {
        setDialog(CLOSED);
      }
      return getFailureMessage(dialog, result);
    },
    [dialog, saveSleep, setGoal],
  );

  const remove = useCallback(async (): Promise<void> => {
    if (dialog.kind !== 'edit') {
      return;
    }
    if (await deleteSleep(dialog.entry.id)) {
      setDialog(CLOSED);
    } else {
      Alert.alert(en.errors.saveFailedTitle, en.errors.saveFailed);
    }
  }, [dialog, deleteSleep]);

  return {
    modalProps: {
      isVisible: dialog.kind !== 'closed',
      ...getTexts(dialog),
      onSubmit: submit,
      onCancel: close,
      onDelete: dialog.kind === 'edit' ? remove : undefined,
    },
    openAdd,
    openEdit,
    openGoal,
  };
}
