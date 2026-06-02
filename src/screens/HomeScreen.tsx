import { useCallback, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View, type ListRenderItem } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenMessage } from '../components/ScreenMessage';
import {
  AmountModal,
  calculateProgress,
  EntryRow,
  getSaveFailureMessage,
  UndoSnackbar,
  useWaterDialog,
  useWaterLog,
  useWaterReminder,
  useWaterRepository,
  WATER_QUICK_ADD_AMOUNTS_ML,
  WaterCard,
  type SaveWaterResult,
  type WaterEntry,
} from '../features/entries';
import { en } from '../i18n/en';
import { useTheme } from '../theme/useTheme';

const SCREEN_PADDING = 16;
const ROW_GAP = 8;

function showSaveFailure(result: SaveWaterResult): void {
  if (result.isSaved) {
    return;
  }
  const title =
    result.reason === 'out_of_range' ? en.errors.invalidAmountTitle : en.errors.saveFailedTitle;
  Alert.alert(title, getSaveFailureMessage(result) ?? '');
}

const keyExtractor = (entry: WaterEntry): string => entry.id;

export function HomeScreen(): React.JSX.Element {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const waterLog = useWaterLog(useWaterRepository());
  const { state, todayTotalMl, todayEntries, undoableEntry, addWater, undoLastAdd, reload } =
    waterLog;
  const { modalProps, openCustomAmount, openEdit, openGoal } = useWaterDialog(waterLog);
  const [isReminderEnabled, setIsReminderEnabled] = useState(false);

  const handleAddWater = useCallback(
    async (amountMl: number): Promise<void> => showSaveFailure(await addWater(amountMl)),
    [addWater],
  );
  useWaterReminder({ isEnabled: isReminderEnabled, onLogWater: handleAddWater });

  const renderEntry = useCallback<ListRenderItem<WaterEntry>>(
    ({ item }) => <EntryRow entry={item} onPress={openEdit} />,
    [openEdit],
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
      <WaterCard
        totalMl={todayTotalMl}
        goalMl={state.goalMl}
        progress={calculateProgress(todayTotalMl, state.goalMl)}
        quickAddAmountsMl={WATER_QUICK_ADD_AMOUNTS_ML}
        isReminderEnabled={isReminderEnabled}
        onQuickAdd={handleAddWater}
        onCustomAdd={openCustomAmount}
        onEditGoal={() => openGoal(state.goalMl)}
        onToggleReminder={setIsReminderEnabled}
      />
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
          <UndoSnackbar amountMl={undoableEntry.value} onUndo={undoLastAdd} />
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
  sectionTitle: { fontSize: 20, fontWeight: '600' },
  rowSeparator: { height: ROW_GAP },
  snackbarSlot: {
    position: 'absolute',
    left: SCREEN_PADDING,
    right: SCREEN_PADDING,
  },
});
