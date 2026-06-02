import { Pressable, StyleSheet, Text, View } from 'react-native';
import { en } from '../../../i18n/en';
import { useTheme } from '../../../theme/useTheme';
import type { HistoryPeriod } from '../types';

const MIN_TOUCH_TARGET = 48;
const OPTIONS: readonly { period: HistoryPeriod; label: string }[] = [
  { period: 'week', label: en.history.week },
  { period: 'month', label: en.history.month },
];

type Props = {
  period: HistoryPeriod;
  onChange: (period: HistoryPeriod) => void;
};

/** Switches between the 7 and 30 day views. The selected one is also marked for screen readers. */
export function PeriodToggle({ period, onChange }: Props): React.JSX.Element {
  const theme = useTheme();

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={en.history.periodLabel}
      style={styles.row}>
      {OPTIONS.map(option => {
        const isSelected = option.period === period;
        return (
          <Pressable
            key={option.period}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onChange(option.period)}
            style={[
              styles.option,
              isSelected ? { backgroundColor: theme.accent } : { backgroundColor: theme.card },
            ]}>
            <Text style={[styles.label, { color: isSelected ? theme.onAccent : theme.text }]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  option: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 16, fontWeight: '600' },
});
