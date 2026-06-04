import { useCallback } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ListRenderItem,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenMessage } from '../components/ScreenMessage';
import {
  AmountModal,
  EntryRow,
  formatWaterAmount,
  useWaterDialog,
  useWaterLog,
  useWaterRepository,
  type WaterEntry,
} from '../features/entries';
import { en } from '../i18n/en';
import { formatDayLabel } from '../lib/format';
import type { UnitSystem } from '../lib/units';
import { useTheme } from '../theme/useTheme';

const SCREEN_PADDING = 16;
const ROW_GAP = 8;
const MIN_TOUCH_TARGET = 48;
/** Shown to callbacks while data is still loading; never displayed. */
const PLACEHOLDER_UNIT_SYSTEM: UnitSystem = 'metric';

const keyExtractor = (entry: WaterEntry): string => entry.id;

type Props = {
  /** The day to show, `YYYY-MM-DD`. */
  localDate: string;
  onBack: () => void;
};

/** All entries for one past day, where each can be changed or deleted. */
export function DayDetailScreen({ localDate, onBack }: Props): React.JSX.Element {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const waterLog = useWaterLog(useWaterRepository(), localDate);
  const { state, dayTotalMl, dayEntries, reload } = waterLog;
  const unitSystem = state.status === 'ready' ? state.unitSystem : PLACEHOLDER_UNIT_SYSTEM;
  const { modalProps, openEdit } = useWaterDialog(waterLog, unitSystem);

  const renderEntry = useCallback<ListRenderItem<WaterEntry>>(
    ({ item }) => <EntryRow entry={item} unitSystem={unitSystem} onPress={openEdit} />,
    [openEdit, unitSystem],
  );

  const header = (
    <View style={styles.header}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        {formatDayLabel(localDate)}
      </Text>
      <Text style={[styles.total, { color: theme.text }]}>
        {en.history.dayTotal(formatWaterAmount(dayTotalMl, unitSystem))}
      </Text>
      {dayEntries.length === 0 && (
        <Text style={[styles.hint, { color: theme.textMuted }]}>{en.history.dayEmpty}</Text>
      )}
    </View>
  );

  return (
    <View
      accessibilityViewIsModal
      style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={en.history.backAccessibilityLabel}
        onPress={onBack}
        style={styles.backButton}>
        <Text style={[styles.backLabel, { color: theme.accent }]}>{en.history.back}</Text>
      </Pressable>
      {state.status === 'loading' && <ScreenMessage isBusy title={en.status.loading} />}
      {state.status === 'error' && (
        <ScreenMessage
          title={en.status.loadFailedTitle}
          message={en.status.loadFailedMessage}
          actionLabel={en.status.retry}
          onAction={reload}
        />
      )}
      {state.status === 'ready' && (
        <FlatList
          data={dayEntries}
          keyExtractor={keyExtractor}
          renderItem={renderEntry}
          ListHeaderComponent={header}
          ItemSeparatorComponent={RowSeparator}
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + SCREEN_PADDING }]}
        />
      )}
      <AmountModal {...modalProps} />
    </View>
  );
}

function RowSeparator(): React.JSX.Element {
  return <View style={styles.rowSeparator} />;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  backButton: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    paddingHorizontal: SCREEN_PADDING,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  backLabel: { fontSize: 18, fontWeight: '600' },
  content: { paddingHorizontal: SCREEN_PADDING },
  header: { gap: 8, marginBottom: SCREEN_PADDING },
  title: { fontSize: 32, fontWeight: '700' },
  total: { fontSize: 20, fontWeight: '600' },
  hint: { fontSize: 14 },
  rowSeparator: { height: ROW_GAP },
});
