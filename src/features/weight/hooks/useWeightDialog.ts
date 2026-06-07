import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { en } from '../../../i18n/en';
import type { UnitSystem } from '../../../lib/units';
import type { AmountModalProps } from '../../entries';
import {
  formatWeightForInput,
  getInvalidWeightMessage,
  getUnitLabel,
  getUnitName,
  parseWeightInput,
} from '../services/weightFormat';
import { displayUnitToKg } from '../services/weightUnits';
import { weightStrings } from '../strings';
import type { SaveWeightResult, WeightLog } from './useWeightLog';

type DialogState =
  | { kind: 'closed' }
  | { kind: 'add' }
  /** `currentKg` is the latest entry's stored value. */
  | { kind: 'edit'; currentKg: number };

const CLOSED: DialogState = { kind: 'closed' };

type WeightDialog = {
  modalProps: AmountModalProps;
  openAdd: () => void;
  openEdit: (currentKg: number) => void;
};

function getFailureMessage(result: SaveWeightResult, unitSystem: UnitSystem): string | null {
  if (result.isSaved) {
    return null;
  }
  return result.reason === 'out_of_range' ? getInvalidWeightMessage(unitSystem) : en.errors.saveFailed;
}

/** Drives the one weight dialog: log a new reading, or edit or delete the latest one. */
export function useWeightDialog(log: WeightLog, unitSystem: UnitSystem): WeightDialog {
  const [dialog, setDialog] = useState<DialogState>(CLOSED);
  const { saveWeight, deleteLatest } = log;

  const close = useCallback((): void => setDialog(CLOSED), []);
  const openAdd = useCallback((): void => setDialog({ kind: 'add' }), []);
  const openEdit = useCallback(
    (currentKg: number): void => setDialog({ kind: 'edit', currentKg }),
    [],
  );

  const submit = useCallback(
    async (text: string): Promise<string | null> => {
      const typed = parseWeightInput(text);
      if (typed === null) {
        return getInvalidWeightMessage(unitSystem);
      }
      const result = await saveWeight(displayUnitToKg(typed, unitSystem), dialog.kind === 'edit');
      if (result.isSaved) {
        setDialog(CLOSED);
      }
      return getFailureMessage(result, unitSystem);
    },
    [dialog.kind, saveWeight, unitSystem],
  );

  const remove = useCallback(async (): Promise<void> => {
    if (await deleteLatest()) {
      setDialog(CLOSED);
    } else {
      Alert.alert(en.errors.saveFailedTitle, en.errors.saveFailed);
    }
  }, [deleteLatest]);

  const isEditing = dialog.kind === 'edit';

  return {
    modalProps: {
      isVisible: dialog.kind !== 'closed',
      title: isEditing ? weightStrings.editTitle : weightStrings.addTitle,
      inputLabel: weightStrings.inputLabel(getUnitName(unitSystem)),
      unitLabel: getUnitLabel(unitSystem),
      keyboardType: 'decimal-pad',
      initialText: dialog.kind === 'edit' ? formatWeightForInput(dialog.currentKg, unitSystem) : '',
      onSubmit: submit,
      onCancel: close,
      onDelete: isEditing ? remove : undefined,
    },
    openAdd,
    openEdit,
  };
}
