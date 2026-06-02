import { Pressable, StyleSheet, Text, View } from 'react-native';
import { en } from '../../../i18n/en';
import { useTheme } from '../../../theme/useTheme';

const MIN_TOUCH_TARGET = 48;

type Props = {
  /** The amount just added, already formatted with its unit, for example "250 ml". */
  amountText: string;
  onUndo: () => void;
};

export function UndoSnackbar({ amountText, onUndo }: Props): React.JSX.Element {
  const theme = useTheme();

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.container, { backgroundColor: theme.snackbar }]}>
      <Text style={[styles.message, { color: theme.onSnackbar }]}>
        {en.water.added(amountText)}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={en.water.undoAccessibilityLabel}
        onPress={onUndo}
        style={styles.action}>
        <Text style={[styles.actionText, { color: theme.snackbarAction }]}>
          {en.water.undo}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    paddingLeft: 16,
    paddingRight: 8,
  },
  message: { fontSize: 16, flex: 1 },
  action: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  actionText: { fontSize: 16, fontWeight: '700' },
});
