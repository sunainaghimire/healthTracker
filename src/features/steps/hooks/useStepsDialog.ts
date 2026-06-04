import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { en } from '../../../i18n/en';
import type { AmountModalProps } from '../../entries';
import {
  getInvalidStepsGoalMessage,
  getInvalidStepsMessage,
  parseStepsInput,
} from '../services/stepsFormat';
import type { SaveStepsResult, StepsLog } from './useStepsLog';

type DialogState =
  | { kind: 'closed' }
  | { kind: 'steps'; currentSteps: number | null }
  | { kind: 'goal'; currentGoal: number };

const CLOSED: DialogState = { kind: 'closed' };

type StepsDialog = {
  modalProps: AmountModalProps;
  /** Opens the dialog to log or change the day's total. `currentSteps` is null when nothing is logged. */
  openSteps: (currentSteps: number | null) => void;
  openGoal: (currentGoal: number) => void;
};

function getInvalidMessage(dialog: DialogState): string {
  return dialog.kind === 'goal' ? getInvalidStepsGoalMessage() : getInvalidStepsMessage();
}

function getTexts(dialog: DialogState): Pick<AmountModalProps, 'title' | 'inputLabel' | 'initialText'> {
  if (dialog.kind === 'goal') {
    return {
      title: en.steps.goalTitle,
      inputLabel: en.steps.goalInputLabel,
      initialText: String(dialog.currentGoal),
    };
  }
  const currentSteps = dialog.kind === 'steps' ? dialog.currentSteps : null;
  return {
    title: currentSteps === null ? en.steps.addTitle : en.steps.editTitle,
    inputLabel: en.steps.inputLabel,
    initialText: currentSteps === null ? '' : String(currentSteps),
  };
}

function getFailureMessage(dialog: DialogState, result: SaveStepsResult): string | null {
  if (result.isSaved) {
    return null;
  }
  return result.reason === 'out_of_range' ? getInvalidMessage(dialog) : en.errors.saveFailed;
}

/** Drives the one steps dialog: log or edit today's total, or change the daily goal. */
export function useStepsDialog(log: StepsLog): StepsDialog {
  const [dialog, setDialog] = useState<DialogState>(CLOSED);
  const { saveSteps, setGoal, deleteSteps } = log;

  const close = useCallback((): void => setDialog(CLOSED), []);
  const openSteps = useCallback(
    (currentSteps: number | null): void => setDialog({ kind: 'steps', currentSteps }),
    [],
  );
  const openGoal = useCallback(
    (currentGoal: number): void => setDialog({ kind: 'goal', currentGoal }),
    [],
  );

  const submit = useCallback(
    async (text: string): Promise<string | null> => {
      const value = parseStepsInput(text);
      if (value === null) {
        return getInvalidMessage(dialog);
      }
      const result = dialog.kind === 'goal' ? await setGoal(value) : await saveSteps(value);
      if (result.isSaved) {
        setDialog(CLOSED);
      }
      return getFailureMessage(dialog, result);
    },
    [dialog, saveSteps, setGoal],
  );

  const remove = useCallback(async (): Promise<void> => {
    if (await deleteSteps()) {
      setDialog(CLOSED);
    } else {
      Alert.alert(en.errors.saveFailedTitle, en.errors.saveFailed);
    }
  }, [deleteSteps]);

  const canDelete = dialog.kind === 'steps' && dialog.currentSteps !== null;

  return {
    modalProps: {
      isVisible: dialog.kind !== 'closed',
      ...getTexts(dialog),
      unitLabel: en.steps.unit,
      keyboardType: 'number-pad',
      onSubmit: submit,
      onCancel: close,
      onDelete: canDelete ? remove : undefined,
    },
    openSteps,
    openGoal,
  };
}
