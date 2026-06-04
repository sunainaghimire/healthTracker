import { memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { en } from '../../../i18n/en';
import { formatTime } from '../../../lib/format';
import type { UnitSystem } from '../../../lib/units';
import { useTheme } from '../../../theme/useTheme';
import { formatWaterAmount } from '../services/waterFormat';
import type { WaterEntry } from '../types';

const MIN_TOUCH_TARGET = 48;

type Props = {
  entry: WaterEntry;
  unitSystem: UnitSystem;
  onPress: (entry: WaterEntry) => void;
};

/** One logged water entry. Tapping it opens it for editing. */
function EntryRowComponent({ entry, unitSystem, onPress }: Props): React.JSX.Element {
  const theme = useTheme();
  const time = formatTime(entry.recordedAt);
  const amount = formatWaterAmount(entry.value, unitSystem);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={en.entries.editAccessibilityLabel(amount, time)}
      onPress={() => onPress(entry)}
      style={[styles.row, { backgroundColor: theme.card }]}>
      <Text style={[styles.time, { color: theme.textMuted }]}>{time}</Text>
      <Text style={[styles.amount, { color: theme.text }]}>{amount}</Text>
    </Pressable>
  );
}

export const EntryRow = memo(EntryRowComponent);

const styles = StyleSheet.create({
  row: {
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  time: { fontSize: 16 },
  amount: { fontSize: 18, fontWeight: '600' },
});
