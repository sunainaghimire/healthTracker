import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../theme/useTheme';
import { goalsStrings } from '../strings';

const MIN_TOUCH_TARGET = 48;

type Props = {
  /** Metric name, for example "Water". */
  label: string;
  /** The current goal with its unit, for example "2,000 ml". */
  valueText: string;
  /** The starting suggestion with its unit; the reset button shows only when the goal differs from it. */
  defaultText: string;
  isDefault: boolean;
  onEdit: () => void;
  onReset: () => void;
};

/** One metric's goal: its name and value, with edit and reset-to-suggestion buttons. */
export function GoalRow({
  label,
  valueText,
  defaultText,
  isDefault,
  onEdit,
  onReset,
}: Props): React.JSX.Element {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <Text style={[styles.label, { color: theme.textMuted }]}>{label}</Text>
        <Text style={[styles.value, { color: theme.text }]}>{valueText}</Text>
      </View>
      {!isDefault && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={goalsStrings.resetAccessibilityLabel(label, defaultText)}
          onPress={onReset}
          style={styles.button}>
          <Text style={[styles.buttonText, { color: theme.accent }]}>{goalsStrings.reset}</Text>
        </Pressable>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={goalsStrings.editAccessibilityLabel(label, valueText)}
        onPress={onEdit}
        style={styles.button}>
        <Text style={[styles.buttonText, { color: theme.accent }]}>{goalsStrings.edit}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  text: { flex: 1 },
  label: { fontSize: 14 },
  value: { fontSize: 18, fontWeight: '600' },
  button: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: { fontSize: 16, fontWeight: '600' },
});
