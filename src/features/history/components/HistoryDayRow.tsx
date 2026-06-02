import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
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
};

/** One day in the list: its date and total, or "No entries". */
function HistoryDayRowComponent({ day, unitSystem, isToday }: Props): React.JSX.Element {
  const theme = useTheme();
  const dayLabel = isToday ? en.history.today : formatDayLabel(day.localDate);
  const amount =
    day.totalMl > 0 ? formatWaterAmount(day.totalMl, unitSystem) : en.history.noEntries;

  return (
    <View
      accessible
      accessibilityLabel={en.history.dayRow(dayLabel, amount)}
      style={[styles.row, { backgroundColor: theme.card }]}>
      <Text style={[styles.day, { color: theme.text }, isToday && styles.today]}>{dayLabel}</Text>
      <Text style={[styles.amount, { color: day.totalMl > 0 ? theme.text : theme.textMuted }]}>
        {amount}
      </Text>
    </View>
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
