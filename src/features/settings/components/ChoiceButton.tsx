import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '../../../theme/useTheme';

const MIN_TOUCH_TARGET = 48;

type Props = {
  label: string;
  isSelected: boolean;
  onPress: () => void;
};

/** One option in a group of choices. The selected one is also marked with a check, not only by color. */
export function ChoiceButton({ label, isSelected, onPress }: Props): React.JSX.Element {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ selected: isSelected }}
      onPress={onPress}
      style={[
        styles.button,
        isSelected ? styles.selected : styles.unselected,
        { borderColor: isSelected ? theme.accent : theme.track },
      ]}>
      <Text style={[styles.text, { color: theme.text }]}>
        {isSelected ? `✓ ${label}` : label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  selected: { borderWidth: 2 },
  unselected: { borderWidth: 1 },
  text: { fontSize: 16, fontWeight: '600' },
});
