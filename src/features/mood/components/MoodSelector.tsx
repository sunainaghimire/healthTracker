import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../theme/useTheme';
import { MOOD_LEVELS } from '../constants';
import { moodStrings } from '../strings';
import type { MoodLevel } from '../types';

const MIN_TOUCH_TARGET = 48;
const OPTION_PADDING = 8;
const SELECTED_BORDER = 3;
const UNSELECTED_BORDER = 1;

type Props = {
  /** The chosen mood, or null when none is set. */
  selected: MoodLevel | null;
  onSelect: (mood: MoodLevel) => void;
};

/**
 * A row of five options. The chosen one is marked with a check, a filled
 * background and a thicker border, so it never relies on color alone.
 */
export function MoodSelector({ selected, onSelect }: Props): React.JSX.Element {
  const theme = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={moodStrings.groupLabel}
      style={styles.row}>
      {MOOD_LEVELS.map(level => {
        const isSelected = level === selected;
        const label = moodStrings.levels[level];
        const textColor = isSelected ? theme.onAccent : theme.text;
        return (
          <Pressable
            key={level}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            accessibilityLabel={moodStrings.optionAccessibilityLabel(label, level)}
            accessibilityHint={isSelected ? moodStrings.selectedHint : moodStrings.selectHint}
            onPress={() => onSelect(level)}
            style={[
              styles.option,
              {
                backgroundColor: isSelected ? theme.accent : theme.card,
                borderColor: isSelected ? theme.accent : theme.track,
                borderWidth: isSelected ? SELECTED_BORDER : UNSELECTED_BORDER,
              },
            ]}>
            <Text style={[styles.mark, { color: textColor }]}>
              {isSelected ? moodStrings.selectedMark : String(level)}
            </Text>
            <Text style={[styles.label, { color: textColor }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6 },
  option: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET + OPTION_PADDING,
    minWidth: MIN_TOUCH_TARGET,
    borderRadius: 12,
    paddingVertical: OPTION_PADDING,
    paddingHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  mark: { fontSize: 20, fontWeight: '700' },
  label: { fontSize: 12, textAlign: 'center' },
});
