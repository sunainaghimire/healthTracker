import { useCallback, useState } from 'react';
import { en } from '../../../i18n/en';
import type { UnitSystem } from '../../../lib/units';
import {
  getEditableAmountText,
  getInvalidGoalMessage,
  getUnitLabel,
  getUnitName,
  parseWaterInputToMl,
  type AmountModalProps,
} from '../../entries';
import {
  getInvalidSleepGoalMessage,
  parseDurationInput,
  sleepStrings,
  toDurationInputTexts,
  type SleepDurationModalProps,
} from '../../sleep';
import { getInvalidStepsGoalMessage, parseStepsInput } from '../../steps';
import type { GoalMetric } from '../services/goalService';
import type { GoalsLog, SaveGoalResult } from './useGoals';

type DialogState = { metric: GoalMetric; current: number } | null;

type GoalDialog = {
  /** For the water and steps goals (a single number). Mount it only while `isVisible`. */
  amountModalProps: AmountModalProps;
  /** For the sleep goal (hours and minutes). Mount it only while `isVisible`. */
  sleepModalProps: SleepDurationModalProps;
  openGoal: (metric: GoalMetric, current: number) => void;
};

function parseAmount(metric: GoalMetric, text: string, unitSystem: UnitSystem): number | null {
  return metric === 'water' ? parseWaterInputToMl(text, unitSystem) : parseStepsInput(text);
}

function invalidMessage(metric: GoalMetric, unitSystem: UnitSystem): string {
  switch (metric) {
    case 'water':
      return getInvalidGoalMessage(unitSystem);
    case 'steps':
      return getInvalidStepsGoalMessage();
    default:
      return getInvalidSleepGoalMessage();
  }
}

function failureMessage(
  result: SaveGoalResult,
  metric: GoalMetric,
  unitSystem: UnitSystem,
): string | null {
  if (result.isSaved) {
    return null;
  }
  return result.reason === 'out_of_range' ? invalidMessage(metric, unitSystem) : en.errors.saveFailed;
}

function amountTexts(
  dialog: DialogState,
  unitSystem: UnitSystem,
): Pick<AmountModalProps, 'title' | 'inputLabel' | 'unitLabel' | 'initialText' | 'keyboardType'> {
  if (dialog?.metric === 'steps') {
    return {
      title: en.steps.goalTitle,
      inputLabel: en.steps.goalInputLabel,
      unitLabel: en.steps.unit,
      initialText: String(dialog.current),
      keyboardType: 'number-pad',
    };
  }
  return {
    title: en.water.goalTitle,
    inputLabel: en.water.goalInputLabel(getUnitName(unitSystem)),
    unitLabel: getUnitLabel(unitSystem),
    initialText: dialog === null ? '' : getEditableAmountText(dialog.current, unitSystem),
    keyboardType: 'decimal-pad',
  };
}

/** Drives the goal editors: one number for water and steps, hours and minutes for sleep. */
export function useGoalDialog(log: GoalsLog, unitSystem: UnitSystem): GoalDialog {
  const [dialog, setDialog] = useState<DialogState>(null);
  const { setGoal } = log;

  const close = useCallback((): void => setDialog(null), []);
  const openGoal = useCallback(
    (metric: GoalMetric, current: number): void => setDialog({ metric, current }),
    [],
  );

  const save = useCallback(
    async (metric: GoalMetric, value: number | null): Promise<string | null> => {
      if (value === null) {
        return invalidMessage(metric, unitSystem);
      }
      const result = await setGoal(metric, value);
      if (result.isSaved) {
        setDialog(null);
      }
      return failureMessage(result, metric, unitSystem);
    },
    [setGoal, unitSystem],
  );

  const submitAmount = useCallback(
    (text: string): Promise<string | null> =>
      dialog === null ? Promise.resolve(null) : save(dialog.metric, parseAmount(dialog.metric, text, unitSystem)),
    [dialog, save, unitSystem],
  );
  const submitSleep = useCallback(
    (hoursText: string, minutesText: string): Promise<string | null> =>
      save('sleep', parseDurationInput(hoursText, minutesText)),
    [save],
  );

  return {
    amountModalProps: {
      isVisible: dialog !== null && dialog.metric !== 'sleep',
      ...amountTexts(dialog, unitSystem),
      onSubmit: submitAmount,
      onCancel: close,
    },
    sleepModalProps: {
      isVisible: dialog?.metric === 'sleep',
      title: sleepStrings.goalTitle,
      hoursLabel: sleepStrings.goalHoursLabel,
      minutesLabel: sleepStrings.goalMinutesLabel,
      initialTexts: toDurationInputTexts(dialog?.metric === 'sleep' ? dialog.current : null),
      onSubmit: submitSleep,
      onCancel: close,
    },
    openGoal,
  };
}
