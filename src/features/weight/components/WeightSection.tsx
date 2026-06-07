import { StyleSheet, Text, View } from 'react-native';
import { en } from '../../../i18n/en';
import type { UnitSystem } from '../../../lib/units';
import { useTheme } from '../../../theme/useTheme';
import { AmountModal, useRefreshWhenActive } from '../../entries';
import { useWeightDialog } from '../hooks/useWeightDialog';
import { useWeightLog } from '../hooks/useWeightLog';
import { getChangeFromPrevious } from '../services/weightService';
import { weightStrings } from '../strings';
import { useWeightRepository } from '../WeightRepositoryContext';
import { WeightCard } from './WeightCard';

const MIN_TOUCH_TARGET = 48;

type Props = {
  /** The app's units setting: 'metric' shows kg, 'imperial' shows lb. Stored values stay kg. */
  unitSystem: UnitSystem;
  /** True while Home is showing; weight refreshes quietly each time it becomes true again. */
  isActive?: boolean;
};

/** Weight on Home: the latest value card plus its loading and error states and the entry dialog. */
export function WeightSection({ unitSystem, isActive = true }: Props): React.JSX.Element {
  const theme = useTheme();
  const log = useWeightLog(useWeightRepository());
  const { modalProps, openAdd, openEdit } = useWeightDialog(log, unitSystem);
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
          {weightStrings.title}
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

  const latest = state.recent[0];
  return (
    <>
      <WeightCard
        latestKg={latest?.value ?? null}
        changeKg={getChangeFromPrevious(state.recent)}
        unitSystem={unitSystem}
        onLogWeight={openAdd}
        onEditLatest={() => {
          if (latest !== undefined) {
            openEdit(latest.value);
          }
        }}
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
