import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  calculateProgress,
  UndoSnackbar,
  useWaterLog,
  useWaterReminder,
  WATER_DEFAULT_GOAL_ML,
  WATER_QUICK_ADD_AMOUNTS_ML,
  WaterCard,
} from '../features/entries';
import { en } from '../i18n/en';
import { useTheme } from '../theme/useTheme';

const SCREEN_PADDING = 16;

export function HomeScreen(): React.JSX.Element {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { todayTotalMl, undoableEntry, addWater, undoLastAdd } = useWaterLog();
  const [isReminderEnabled, setIsReminderEnabled] = useState(false);

  const handleAddWater = useCallback(
    (amountMl: number): void => {
      const result = addWater(amountMl);
      if (!result.isValid) {
        Alert.alert(en.errors.invalidAmountTitle, en.water.invalidAmount);
      }
    },
    [addWater],
  );

  useWaterReminder({ isEnabled: isReminderEnabled, onLogWater: handleAddWater });

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + SCREEN_PADDING },
        ]}>
        <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
          {en.home.title}
        </Text>
        <WaterCard
          totalMl={todayTotalMl}
          goalMl={WATER_DEFAULT_GOAL_ML}
          progress={calculateProgress(todayTotalMl, WATER_DEFAULT_GOAL_ML)}
          quickAddAmountsMl={WATER_QUICK_ADD_AMOUNTS_ML}
          isReminderEnabled={isReminderEnabled}
          onQuickAdd={handleAddWater}
          onToggleReminder={setIsReminderEnabled}
        />
      </ScrollView>
      {undoableEntry !== null && (
        <View
          style={[
            styles.snackbarSlot,
            { bottom: insets.bottom + SCREEN_PADDING },
          ]}>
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
