import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { en } from '../../../i18n/en';
import type { AmountModalProps } from '../components/AmountModal';
import { parseAmountInput } from '../services/amountInput';
import type { WaterEntry } from '../types';
import { getSaveFailureMessage } from './saveFailureMessage';
import type { WaterActions } from './useWaterActions';

type DialogState =
  | { kind: 'closed' }
  | { kind: 'custom' }
  | { kind: 'edit'; entry: WaterEntry };

const CLOSED: DialogState = { kind: 'closed' };

type WaterDialog = {
  modalProps: AmountModalProps;
  openCustomAmount: () => void;
  openEdit: (entry: WaterEntry) => void;
};

/** Drives the one amount dialog, used both to add a custom amount and to edit an entry. */
export function useWaterDialog(actions: WaterActions): WaterDialog {
  const { addWater, updateEntry, deleteEntry } = actions;
  const [dialog, setDialog] = useState<DialogState>(CLOSED);

  const close = useCallback((): void => setDialog(CLOSED), []);
  const openCustomAmount = useCallback((): void => setDialog({ kind: 'custom' }), []);
  const openEdit = useCallback(
    (entry: WaterEntry): void => setDialog({ kind: 'edit', entry }),
    [],
  );

  const submit = useCallback(
    async (text: string): Promise<string | null> => {
      const amountMl = parseAmountInput(text);
      if (amountMl === null) {
        return en.water.invalidAmount;
      }
      const result =
        dialog.kind === 'edit'
          ? await updateEntry(dialog.entry.id, amountMl)
          : await addWater(amountMl);
      if (result.isSaved) {
        setDialog(CLOSED);
      }
      return getSaveFailureMessage(result);
    },
    [dialog, addWater, updateEntry],
  );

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
      title: dialog.kind === 'edit' ? en.entries.editTitle : en.water.customTitle,
      inputLabel: en.water.amountInputLabel,
      unitLabel: en.water.unitMl,
      initialText: dialog.kind === 'edit' ? String(dialog.entry.value) : '',
      onSubmit: submit,
      onCancel: close,
      onDelete: dialog.kind === 'edit' ? remove : undefined,
    },
    openCustomAmount,
    openEdit,
  };
}
