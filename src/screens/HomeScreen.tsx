import { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View, type ListRenderItem } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenMessage } from '../components/ScreenMessage';
import {
  AmountModal,
  calculateProgress,
  EntryRow,
  formatWaterAmount,
  getQuickAddAmountsMl,
  getSaveFailureMessage,
  UndoSnackbar,
  useCurrentLocalDate,
  useRefreshWhenActive,
  useWaterDialog,
  useWaterLog,
  useWaterReminder,
  useWaterRepository,
  WaterCard,
  type SaveWaterResult,
  type WaterEntry,
} from '../features/entries';
import { MoodSection } from '../features/mood';
import { SleepSection } from '../features/sleep';
import { StepsSection } from '../features/steps';
import { WeightSection } from '../features/weight';
import { en } from '../i18n/en';
import { formatLongDate } from '../lib/format';
import type { UnitSystem } from '../lib/units';
import { useTheme } from '../theme/useTheme';

const SCREEN_PADDING = 16;
const ROW_GAP = 8;
/** Shown to hooks while data is still loading; never displayed. */
const PLACEHOLDER_UNIT_SYSTEM: UnitSystem = 'metric';

function showSaveFailure(result: SaveWaterResult, unitSystem: UnitSystem): void {
  if (result.isSaved) {
    return;
  }
  const title =
    result.reason === 'out_of_range' ? en.errors.invalidAmountTitle : en.errors.saveFailedTitle;
  Alert.alert(title, getSaveFailureMessage(result, unitSystem) ?? '');
}

const keyExtractor = (entry: WaterEntry): string => entry.id;

type Props = {
  /** True while the Home tab is showing; today's data refreshes quietly each time it becomes true again. */
  isActive?: boolean;
};

export function HomeScreen({ isActive = true }: Props): React.JSX.Element {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const today = useCurrentLocalDate();
  const waterLog = useWaterLog(useWaterRepository(), today);
  useRefreshWhenActive(isActive, waterLog.refresh);
  const {
    state,
    dayTotalMl: todayTotalMl,
    dayEntries: todayEntries,
    undoableEntry,
    addWater,
    undoLastAdd,
    reload,
  } = waterLog;
  const unitSystem = state.status === 'ready' ? state.unitSystem : PLACEHOLDER_UNIT_SYSTEM;
  const { modalProps, openCustomAmount, openEdit, openGoal } = useWaterDialog(
    waterLog,
    unitSystem,
  );
  const [isReminderEnabled, setIsReminderEnabled] = useState(false);

  const handleAddWater = useCallback(
    async (amountMl: number): Promise<void> =>
      showSaveFailure(await addWater(amountMl), unitSystem),
    [addWater, unitSystem],
  );
  useWaterReminder({ isEnabled: isReminderEnabled, unitSystem, onLogWater: handleAddWater });

  const { setUnitSystem } = waterLog;
  const handleToggleImperialUnits = useCallback(
    async (isImperial: boolean): Promise<void> => {
      if (!(await setUnitSystem(isImperial ? 'imperial' : 'metric'))) {
        Alert.alert(en.errors.saveFailedTitle, en.errors.saveFailed);
      }
    },
    [setUnitSystem],
  );

  const quickAddAmountsMl = useMemo(() => getQuickAddAmountsMl(unitSystem), [unitSystem]);
  const renderEntry = useCallback<ListRenderItem<WaterEntry>>(
    ({ item }) => <EntryRow entry={item} unitSystem={unitSystem} onPress={openEdit} />,
    [openEdit, unitSystem],
  );

  if (state.status === 'loading') {
    return <ScreenMessage isBusy title={en.status.loading} />;
  }
  if (state.status === 'error') {
    return (
      <ScreenMessage
        title={en.status.loadFailedTitle}
        message={en.status.loadFailedMessage}
        actionLabel={en.status.retry}
        onAction={reload}
      />
    );
  }

  const header = (
    <View style={styles.header}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        {en.home.title}
      </Text>
      <Text style={[styles.date, { color: theme.textMuted }]}>{formatLongDate(today)}</Text>
      <WaterCard
        totalMl={todayTotalMl}
        goalMl={state.goalMl}
        progress={calculateProgress(todayTotalMl, state.goalMl)}
        unitSystem={state.unitSystem}
        quickAddAmountsMl={quickAddAmountsMl}
        isReminderEnabled={isReminderEnabled}
        onQuickAdd={handleAddWater}
        onCustomAdd={openCustomAmount}
        onEditGoal={() => openGoal(state.goalMl)}
        onToggleReminder={setIsReminderEnabled}
        onToggleImperialUnits={handleToggleImperialUnits}
      />
      <StepsSection isActive={isActive} />
      <SleepSection isActive={isActive} />
      <WeightSection unitSystem={state.unitSystem} isActive={isActive} />
      <MoodSection isActive={isActive} />
      {todayEntries.length > 0 && (
        <Text accessibilityRole="header" style={[styles.sectionTitle, { color: theme.text }]}>
          {en.entries.sectionTitle}
        </Text>
      )}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={todayEntries}
        keyExtractor={keyExtractor}
        renderItem={renderEntry}
        ListHeaderComponent={header}
        ItemSeparatorComponent={RowSeparator}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + SCREEN_PADDING, paddingBottom: insets.bottom + SCREEN_PADDING * 5 },
        ]}
      />
      <AmountModal {...modalProps} />
      {undoableEntry !== null && (
        <View style={[styles.snackbarSlot, { bottom: insets.bottom + SCREEN_PADDING }]}>
          <UndoSnackbar
            key={undoableEntry.id}
            amountText={formatWaterAmount(undoableEntry.value, unitSystem)}
            onUndo={undoLastAdd}
          />
        </View>
      )}
    </View>
  );
}

function RowSeparator(): React.JSX.Element {
  return <View style={styles.rowSeparator} />;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: SCREEN_PADDING },
  header: { gap: SCREEN_PADDING, marginBottom: SCREEN_PADDING },
  title: { fontSize: 32, fontWeight: '700' },
  date: { fontSize: 18, marginTop: -ROW_GAP },
  sectionTitle: { fontSize: 20, fontWeight: '600' },
  rowSeparator: { height: ROW_GAP },
  snackbarSlot: {
    position: 'absolute',
    left: SCREEN_PADDING,
    right: SCREEN_PADDING,
  },
});
