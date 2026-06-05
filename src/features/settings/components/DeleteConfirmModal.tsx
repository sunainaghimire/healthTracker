import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { en } from '../../../i18n/en';
import { useTheme } from '../../../theme/useTheme';

const MIN_TOUCH_TARGET = 48;

type Props = {
  isVisible: boolean;
  isWorking: boolean;
  /** Shown when the last attempt failed. */
  hasError: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Asks the user to type a word before everything is deleted, so it cannot happen by a stray tap. */
export function DeleteConfirmModal({
  isVisible,
  isWorking,
  hasError,
  onConfirm,
  onCancel,
}: Props): React.JSX.Element {
  const theme = useTheme();
  const [text, setText] = useState('');

  useEffect(() => {
    if (isVisible) {
      setText('');
    }
  }, [isVisible]);

  const isConfirmed =
    text.trim().toLowerCase() === en.settings.deleteConfirmWord.toLowerCase() && !isWorking;

  return (
    <Modal transparent animationType="fade" visible={isVisible} onRequestClose={onCancel}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}>
        <View accessibilityViewIsModal style={[styles.sheet, { backgroundColor: theme.card }]}>
          <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
            {en.settings.deleteTitle}
          </Text>
          <Text style={{ color: theme.text }}>{en.settings.deleteWarning}</Text>
          <TextInput
            autoFocus
            autoCapitalize="characters"
            autoCorrect={false}
            accessibilityLabel={en.settings.deleteInputLabel(en.settings.deleteConfirmWord)}
            value={text}
            onChangeText={setText}
            style={[styles.input, { color: theme.text, borderColor: theme.track }]}
          />
          {hasError && (
            <Text
              accessibilityLiveRegion="polite"
              accessibilityRole="alert"
              style={[styles.error, { color: theme.text }]}>
              {en.settings.deleteFailed}
            </Text>
          )}
          <View style={styles.buttons}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={en.entries.cancel}
              onPress={onCancel}
              style={[styles.button, styles.outlinedButton, { borderColor: theme.track }]}>
              <Text style={[styles.buttonText, { color: theme.text }]}>{en.entries.cancel}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={en.settings.deleteConfirmButton}
              accessibilityState={{ disabled: !isConfirmed, busy: isWorking }}
              disabled={!isConfirmed}
              onPress={onConfirm}
              style={[
                styles.button,
                styles.destructiveButton,
                { borderColor: theme.text },
                !isConfirmed && styles.dimmed,
              ]}>
              <Text style={[styles.buttonText, { color: theme.text }]}>
                {isWorking ? en.settings.deleting : en.settings.deleteConfirmButton}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  sheet: { borderRadius: 16, padding: 20, gap: 16 },
  title: { fontSize: 20, fontWeight: '600' },
  input: {
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 20,
  },
  error: { fontSize: 14, fontWeight: '600' },
  buttons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, flexWrap: 'wrap' },
  button: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlinedButton: { borderWidth: 1 },
  destructiveButton: { borderWidth: 2 },
  dimmed: { opacity: 0.4 },
  buttonText: { fontSize: 16, fontWeight: '600' },
});
