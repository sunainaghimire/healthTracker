import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/useTheme';

const MIN_TOUCH_TARGET = 48;

type Props = {
  title: string;
  message?: string;
  /** Shows a spinner, for loading states. */
  isBusy?: boolean;
  actionLabel?: string;
  onAction?: () => void;
};

/** Full-screen message for loading and error states. */
export function ScreenMessage({
  title,
  message,
  isBusy = false,
  actionLabel,
  onAction,
}: Props): React.JSX.Element {
  const theme = useTheme();

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.container, { backgroundColor: theme.background }]}>
      {isBusy && <ActivityIndicator color={theme.accent} size="large" />}
      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
      {message !== undefined && (
        <Text style={[styles.message, { color: theme.textMuted }]}>{message}</Text>
      )}
      {actionLabel !== undefined && onAction !== undefined && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          onPress={onAction}
          style={[styles.button, { backgroundColor: theme.accent }]}>
          <Text style={[styles.buttonText, { color: theme.onAccent }]}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  title: { fontSize: 20, fontWeight: '600', textAlign: 'center' },
  message: { fontSize: 16, textAlign: 'center' },
  button: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: 16, fontWeight: '600' },
});
