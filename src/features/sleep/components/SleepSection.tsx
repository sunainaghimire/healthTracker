import { StyleSheet, Text, View } from 'react-native';
import { en } from '../../../i18n/en';
import { useTheme } from '../../../theme/useTheme';
import { calculateProgress, useCurrentLocalDate, useRefreshWhenActive } from '../../entries';
import { useSleepDialog } from '../hooks/useSleepDialog';
import { useSleepLog } from '../hooks/useSleepLog';
import { sumSleepMinutes } from '../services/sleepService';
import { sleepStrings } from '../strings';
import { useSleepRepository } from '../SleepRepositoryContext';
import { SleepCard } from './SleepCard';
import { SleepDurationModal } from './SleepDurationModal';

const MIN_TOUCH_TARGET = 48;

type Props = {
  /** True while Home is showing; sleep refreshes quietly each time it becomes true again. */
  isActive?: boolean;
};

/** Today's sleep on Home: the progress card plus its loading and error states and the entry dialog. */
export function SleepSection({ isActive = true }: Props): React.JSX.Element {
  const theme = useTheme();
  const log = useSleepLog(useSleepRepository(), useCurrentLocalDate());
  const { modalProps, openAdd, openEdit, openGoal } = useSleepDialog(log);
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
          {sleepStrings.title}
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

  const totalMinutes = sumSleepMinutes(state.entries);
  return (
    <>
      <SleepCard
        totalMinutes={totalMinutes}
        goalMinutes={state.goal}
        progress={calculateProgress(totalMinutes, state.goal)}
        sessions={state.entries}
        onLogSleep={openAdd}
        onEditSession={openEdit}
        onEditGoal={() => openGoal(state.goal)}
      />
      {modalProps.isVisible && <SleepDurationModal {...modalProps} />}
    </>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 20, gap: 12 },
  title: { fontSize: 20, fontWeight: '600' },
  retry: { minHeight: MIN_TOUCH_TARGET, fontSize: 16, fontWeight: '600', textAlignVertical: 'center' },
});
