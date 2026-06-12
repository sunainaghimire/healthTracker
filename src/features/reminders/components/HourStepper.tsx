import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../theme/useTheme';
import { LAST_HOUR } from '../constants';
import { reminderStrings } from '../strings';

const MIN_TOUCH_TARGET = 48;

type Props = {
  /** What is being set, for example "Start". */
  label: string;
  hour: number;
  /** Lowest and highest hour allowed. */
  min?: number;
  max?: number;
  step?: number;
  /** Shows the value, for example "9 AM". Defaults to the hour in the device's format. */
  formatValue?: (hour: number) => string;
  onChange: (hour: number) => void;
};

/** A value with a minus and a plus button, so no time picker library is needed. */
export function HourStepper({
  label,
  hour,
  min = 0,
  max = LAST_HOUR,
  step = 1,
  formatValue = reminderStrings.hourLabel,
  onChange,
}: Props): React.JSX.Element {
  const theme = useTheme();
  const valueText = formatValue(hour);
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: valueText }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={event => {
        const delta = event.nativeEvent.actionName === 'increment' ? step : -step;
        onChange(Math.min(Math.max(hour + delta, min), max));
      }}
      style={styles.row}>
      <Text style={[styles.label, { color: theme.textMuted }]}>{label}</Text>
      <Pressable
        accessibilityElementsHidden
        importantForAccessibility="no"
        disabled={hour - step < min}
        onPress={() => onChange(hour - step)}
        style={[styles.button, { borderColor: theme.track }, hour - step < min && styles.dimmed]}>
        <Text style={[styles.symbol, { color: theme.text }]}>{'−'}</Text>
      </Pressable>
      <Text style={[styles.value, { color: theme.text }]}>{valueText}</Text>
      <Pressable
        accessibilityElementsHidden
        importantForAccessibility="no"
        disabled={hour + step > max}
        onPress={() => onChange(hour + step)}
        style={[styles.button, { borderColor: theme.track }, hour + step > max && styles.dimmed]}>
        <Text style={[styles.symbol, { color: theme.text }]}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontSize: 14, minWidth: 48 },
  button: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dimmed: { opacity: 0.4 },
  symbol: { fontSize: 22, fontWeight: '600' },
  value: { fontSize: 16, fontWeight: '600', minWidth: 72, textAlign: 'center' },
});
