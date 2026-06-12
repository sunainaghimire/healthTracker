import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../theme/useTheme';
import { ALL_WEEKDAYS } from '../constants';
import { reminderStrings } from '../strings';
import type { Weekday } from '../types';

const MIN_TOUCH_TARGET = 48;

/** Weekday names in the device language. Weekday 1 is Sunday, so Sunday 2000-01-02 maps to 1. */
export function weekdayName(weekday: Weekday, style: 'short' | 'long' = 'short'): string {
  return new Intl.DateTimeFormat(undefined, { weekday: style }).format(new Date(2000, 0, 1 + weekday));
}

type Props = {
  selected: readonly Weekday[];
  onChange: (weekdays: Weekday[]) => void;
};

/** Seven toggles, Monday first. A chosen day shows a check as well as a border, not color alone. */
export function WeekdayPicker({ selected, onChange }: Props): React.JSX.Element {
  const theme = useTheme();
  const toggle = (day: Weekday): void =>
    onChange(selected.includes(day) ? selected.filter(item => item !== day) : [...selected, day]);

  return (
    <View style={styles.row}>
      {ALL_WEEKDAYS.map(day => {
        const isSelected = selected.includes(day);
        return (
          <Pressable
            key={day}
            accessibilityRole="checkbox"
            accessibilityLabel={reminderStrings.dayAccessibilityLabel(weekdayName(day, 'long'))}
            accessibilityState={{ checked: isSelected }}
            onPress={() => toggle(day)}
            style={[
              styles.day,
              isSelected ? styles.selected : styles.unselected,
              { borderColor: isSelected ? theme.accent : theme.track },
            ]}>
            <Text style={[styles.text, { color: theme.text }]}>
              {isSelected ? `✓${weekdayName(day)}` : weekdayName(day)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  day: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    borderRadius: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { borderWidth: 2 },
  unselected: { borderWidth: 1 },
  text: { fontSize: 14, fontWeight: '600' },
});
