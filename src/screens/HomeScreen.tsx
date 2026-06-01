import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenMessage } from '../components/ScreenMessage';
import {
  calculateProgress,
  UndoSnackbar,
  useWaterLog,
  useWaterReminder,
  useWaterRepository,
  WATER_QUICK_ADD_AMOUNTS_ML,
  WaterCard,
  type AddWaterResult,
} from '../features/entries';
import { en } from '../i18n/en';
import { useTheme } from '../theme/useTheme';

const SCREEN_PADDING = 16;

function showAddFailure(result: AddWaterResult): void {
  if (result.isSaved) {
    return;
  }
  if (result.reason === 'out_of_range') {
    Alert.alert(en.errors.invalidAmountTitle, en.water.invalidAmount);
  } else {
    Alert.alert(en.errors.saveFailedTitle, en.errors.saveFailed);
  }
}

export function HomeScreen(): React.JSX.Element {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { state, todayTotalMl, undoableEntry, addWater, undoLastAdd, reload } = useWaterLog(
    useWaterRepository(),
  );
  const [isReminderEnabled, setIsReminderEnabled] = useState(false);

  const handleAddWater = useCallback(
    async (amountMl: number): Promise<void> => showAddFailure(await addWater(amountMl)),
    [addWater],
  );

  useWaterReminder({ isEnabled: isReminderEnabled, onLogWater: handleAddWater });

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

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + SCREEN_PADDING }]}>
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
          onToggleReminder={setIsReminderEnabled}
        />
      </ScrollView>
      {undoableEntry !== null && (
        <View style={[styles.snackbarSlot, { bottom: insets.bottom + SCREEN_PADDING }]}>
          <UndoSnackbar amountMl={undoableEntry.value} onUndo={undoLastAdd} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: SCREEN_PADDING, gap: SCREEN_PADDING },
  title: { fontSize: 32, fontWeight: '700' },
  snackbarSlot: {
    position: 'absolute',
    left: SCREEN_PADDING,
    right: SCREEN_PADDING,
  },
});
