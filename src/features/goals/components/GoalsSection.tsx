import { Alert, Pressable, StyleSheet, Text } from 'react-native';
import { en } from '../../../i18n/en';
import type { UnitSystem } from '../../../lib/units';
import { useTheme } from '../../../theme/useTheme';
import { AmountModal, formatWaterAmount, useRefreshWhenActive } from '../../entries';
import { formatSleepDuration, SleepDurationModal } from '../../sleep';
import { formatSteps } from '../../steps';
import { useGoalDialog } from '../hooks/useGoalDialog';
import { useGoals } from '../hooks/useGoals';
import {
  GOAL_DEFAULTS,
  GOAL_METRICS,
  isDefaultGoal,
  type GoalMetric,
} from '../services/goalService';
import { goalsStrings } from '../strings';
import { GoalRow } from './GoalRow';

const MIN_TOUCH_TARGET = 48;

const LABELS: Record<GoalMetric, string> = {
  water: goalsStrings.metricWater,
  steps: goalsStrings.metricSteps,
  sleep: goalsStrings.metricSleep,
};

function formatGoal(metric: GoalMetric, value: number, unitSystem: UnitSystem): string {
  switch (metric) {
    case 'water':
      return formatWaterAmount(value, unitSystem);
    case 'steps':
      return goalsStrings.stepsValue(formatSteps(value));
    default:
      return formatSleepDuration(value);
  }
}

type Props = {
  unitSystem: UnitSystem;
  /** True while the Settings tab is showing; goals refresh quietly each time it becomes true again. */
  isActive?: boolean;
};

/** The Settings list of daily goals, one row per metric, with loading and error states. */
export function GoalsSection({ unitSystem, isActive = true }: Props): React.JSX.Element {
  const theme = useTheme();
  const log = useGoals();
  const { amountModalProps, sleepModalProps, openGoal } = useGoalDialog(log, unitSystem);
  const { state, reload, refresh, resetGoal } = log;
  useRefreshWhenActive(isActive, refresh);

  const handleReset = async (metric: GoalMetric): Promise<void> => {
    if (!(await resetGoal(metric))) {
      Alert.alert(en.errors.saveFailedTitle, goalsStrings.resetFailed);
    }
  };

  if (state.status === 'loading') {
    return (
      <Text accessibilityLiveRegion="polite" style={{ color: theme.textMuted }}>
        {en.status.loading}
      </Text>
    );
  }
  if (state.status === 'error') {
    return (
      <>
        <Text style={{ color: theme.textMuted }}>{en.status.loadFailedMessage}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={en.status.retry}
          onPress={reload}
          style={styles.retry}>
          <Text style={[styles.retryText, { color: theme.accent }]}>{en.status.retry}</Text>
        </Pressable>
      </>
    );
  }

  return (
    <>
      <Text style={[styles.hint, { color: theme.textMuted }]}>{goalsStrings.hint}</Text>
      {GOAL_METRICS.map(metric => (
        <GoalRow
          key={metric}
          label={LABELS[metric]}
          valueText={formatGoal(metric, state.goals[metric], unitSystem)}
          defaultText={formatGoal(metric, GOAL_DEFAULTS[metric], unitSystem)}
          isDefault={isDefaultGoal(metric, state.goals[metric])}
          onEdit={() => openGoal(metric, state.goals[metric])}
          onReset={() => handleReset(metric)}
        />
      ))}
      {amountModalProps.isVisible && <AmountModal {...amountModalProps} />}
      {sleepModalProps.isVisible && <SleepDurationModal {...sleepModalProps} />}
    </>
  );
}

const styles = StyleSheet.create({
  hint: { fontSize: 14 },
  retry: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' },
  retryText: { fontSize: 16, fontWeight: '600' },
});
