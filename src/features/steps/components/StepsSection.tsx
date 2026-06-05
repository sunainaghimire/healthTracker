import { StyleSheet, Text, View } from 'react-native';
import { en } from '../../../i18n/en';
import { useTheme } from '../../../theme/useTheme';
import {
  AmountModal,
  calculateProgress,
  useCurrentLocalDate,
  useRefreshWhenActive,
} from '../../entries';
import { useStepsDialog } from '../hooks/useStepsDialog';
import { useStepsLog } from '../hooks/useStepsLog';
import { useStepsRepository } from '../StepsRepositoryContext';
import { StepsCard } from './StepsCard';

const MIN_TOUCH_TARGET = 48;

type Props = {
  /** True while Home is showing; steps refresh quietly each time it becomes true again. */
  isActive?: boolean;
};

/** Today's steps on Home: the progress card plus its loading and error states and the entry dialog. */
export function StepsSection({ isActive = true }: Props): React.JSX.Element {
  const theme = useTheme();
  const log = useStepsLog(useStepsRepository(), useCurrentLocalDate());
  const { modalProps, openSteps, openGoal } = useStepsDialog(log);
  const { state, reload, refresh } = log;
  useRefreshWhenActive(isActive, refresh);

  if (state.status === 'loading') {
    return (
      <View style={[styles.card, { backgroundColor: theme.card }]}>
        <Text accessibilityLiveRegion="polite" style={{ color: theme.textMuted }}>
          {en.status.loading}
        </Text>
      </View>
    );
  }
  if (state.status === 'error') {
    return (
      <View style={[styles.card, { backgroundColor: theme.card }]}>
        <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
          {en.steps.title}
        </Text>
        <Text style={{ color: theme.textMuted }}>{en.status.loadFailedMessage}</Text>
        <Text
          accessibilityRole="button"
          accessibilityLabel={en.status.retry}
          onPress={reload}
          style={[styles.retry, { color: theme.accent }]}>
          {en.status.retry}
        </Text>
      </View>
    );
  }

  const steps = state.entry?.value ?? 0;
  return (
    <>
      <StepsCard
        steps={steps}
        goal={state.goal}
        progress={calculateProgress(steps, state.goal)}
        source={state.entry?.source ?? null}
        onLogSteps={() => openSteps(state.entry?.value ?? null)}
        onEditGoal={() => openGoal(state.goal)}
      />
      {modalProps.isVisible && <AmountModal {...modalProps} />}
    </>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 20, gap: 12 },
  title: { fontSize: 20, fontWeight: '600' },
  retry: { minHeight: MIN_TOUCH_TARGET, fontSize: 16, fontWeight: '600', textAlignVertical: 'center' },
});
