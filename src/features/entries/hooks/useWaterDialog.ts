import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { en } from '../../../i18n/en';
import type { UnitSystem } from '../../../lib/units';
import type { AmountModalProps } from '../components/AmountModal';
import {
  getEditableAmountText,
  getInvalidAmountMessage,
  getInvalidGoalMessage,
  getUnitLabel,
  getUnitName,
  parseWaterInputToMl,
} from '../services/waterFormat';
import type { WaterEntry } from '../types';
import { getSaveFailureMessage } from './saveFailureMessage';
import type { SaveWaterResult, WaterActions } from './useWaterActions';

type DialogState =
  | { kind: 'closed' }
  | { kind: 'custom' }
  | { kind: 'edit'; entry: WaterEntry }
  | { kind: 'goal'; currentGoalMl: number };

const CLOSED: DialogState = { kind: 'closed' };

type WaterDialog = {
  modalProps: AmountModalProps;
  openCustomAmount: () => void;
  openEdit: (entry: WaterEntry) => void;
  openGoal: (currentGoalMl: number) => void;
};

type DialogTexts = Pick<AmountModalProps, 'title' | 'inputLabel' | 'initialText'>;

function getDialogTexts(dialog: DialogState, system: UnitSystem): DialogTexts {
  const unitName = getUnitName(system);
  switch (dialog.kind) {
    case 'edit':
      return {
        title: en.entries.editTitle,
        inputLabel: en.water.amountInputLabel(unitName),
        initialText: getEditableAmountText(dialog.entry.value, system),
      };
    case 'goal':
      return {
        title: en.water.goalTitle,
        inputLabel: en.water.goalInputLabel(unitName),
        initialText: getEditableAmountText(dialog.currentGoalMl, system),
      };
    default:
      return {
        title: en.water.customTitle,
        inputLabel: en.water.amountInputLabel(unitName),
        initialText: '',
      };
  }
}

function saveForDialog(
  dialog: DialogState,
  actions: WaterActions,
  amountMl: number,
): Promise<SaveWaterResult> {
  switch (dialog.kind) {
    case 'edit':
      return actions.updateEntry(dialog.entry.id, amountMl);
    case 'goal':
      return actions.setGoal(amountMl);
    default:
      return actions.addWater(amountMl);
  }
}

function getDialogFailureMessage(
  dialog: DialogState,
  result: SaveWaterResult,
  system: UnitSystem,
): string | null {
  const isBadGoal = dialog.kind === 'goal' && !result.isSaved && result.reason === 'out_of_range';
  return isBadGoal ? getInvalidGoalMessage(system) : getSaveFailureMessage(result, system);
}

/** Drives the one amount dialog: add a custom amount, edit an entry, or change the daily goal. */
export function useWaterDialog(actions: WaterActions, unitSystem: UnitSystem): WaterDialog {
  const [dialog, setDialog] = useState<DialogState>(CLOSED);

  const close = useCallback((): void => setDialog(CLOSED), []);
  const openCustomAmount = useCallback((): void => setDialog({ kind: 'custom' }), []);
  const openEdit = useCallback(
    (entry: WaterEntry): void => setDialog({ kind: 'edit', entry }),
    [],
  );
  const openGoal = useCallback(
    (currentGoalMl: number): void => setDialog({ kind: 'goal', currentGoalMl }),
    [],
  );

  const submit = useCallback(
    async (text: string): Promise<string | null> => {
      const amountMl = parseWaterInputToMl(text, unitSystem);
      if (amountMl === null) {
        return dialog.kind === 'goal'
          ? getInvalidGoalMessage(unitSystem)
          : getInvalidAmountMessage(unitSystem);
      }
      const result = await saveForDialog(dialog, actions, amountMl);
      if (result.isSaved) {
        setDialog(CLOSED);
      }
      return getDialogFailureMessage(dialog, result, unitSystem);
    },
    [dialog, actions, unitSystem],
  );

  const { deleteEntry } = actions;
  const remove = useCallback(async (): Promise<void> => {
    if (dialog.kind !== 'edit') {
      return;
    }
    if (await deleteEntry(dialog.entry.id)) {
      setDialog(CLOSED);
    } else {
      Alert.alert(en.errors.saveFailedTitle, en.errors.saveFailed);
    }
  }, [dialog, deleteEntry]);

  return {
    modalProps: {
      isVisible: dialog.kind !== 'closed',
      ...getDialogTexts(dialog, unitSystem),
      unitLabel: getUnitLabel(unitSystem),
      onSubmit: submit,
      onCancel: close,
      onDelete: dialog.kind === 'edit' ? remove : undefined,
    },
    openCustomAmount,
    openEdit,
    openGoal,
  };
}
