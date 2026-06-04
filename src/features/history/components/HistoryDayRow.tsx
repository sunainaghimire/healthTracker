import { memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { en } from '../../../i18n/en';
import { formatDayLabel } from '../../../lib/format';
import type { UnitSystem } from '../../../lib/units';
import { useTheme } from '../../../theme/useTheme';
import { formatWaterAmount } from '../../entries';
import type { HistoryDay } from '../types';

const MIN_ROW_HEIGHT = 48;

type Props = {
  day: HistoryDay;
  unitSystem: UnitSystem;
  isToday: boolean;
  /** Called when a day that has entries is tapped. */
  onPress: (day: HistoryDay) => void;
};

/** One day in the list: its date and total, or "No entries". A day with entries opens its detail. */
function HistoryDayRowComponent({ day, unitSystem, isToday, onPress }: Props): React.JSX.Element {
  const theme = useTheme();
  const hasEntries = day.totalMl > 0;
  const dayLabel = isToday ? en.history.today : formatDayLabel(day.localDate);
  const amount = hasEntries ? formatWaterAmount(day.totalMl, unitSystem) : en.history.noEntries;

  return (
    <Pressable
      accessible
      accessibilityRole={hasEntries ? 'button' : undefined}
      accessibilityLabel={en.history.dayRow(dayLabel, amount)}
      accessibilityHint={hasEntries ? en.history.dayRowHint : undefined}
      disabled={!hasEntries}
      onPress={() => onPress(day)}
      style={[styles.row, { backgroundColor: theme.card }]}>
      <Text style={[styles.day, { color: theme.text }, isToday && styles.today]}>{dayLabel}</Text>
      <Text style={[styles.amount, { color: hasEntries ? theme.text : theme.textMuted }]}>
        {amount}
      </Text>
    </Pressable>
  );
}

export const HistoryDayRow = memo(HistoryDayRowComponent);

const styles = StyleSheet.create({
  row: {
    minHeight: MIN_ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  day: { fontSize: 16 },
  today: { fontWeight: '700' },
  amount: { fontSize: 16, fontWeight: '600' },
});
