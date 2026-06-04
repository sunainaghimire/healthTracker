import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  type KeyboardTypeOptions,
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

export type AmountModalProps = {
  isVisible: boolean;
  title: string;
  /** Names the input for screen readers, for example "Amount in millilitres". */
  inputLabel: string;
  unitLabel: string;
  /** Defaults to a decimal pad; pass `number-pad` for whole numbers. */
  keyboardType?: KeyboardTypeOptions;
  initialText: string;
  /** Returns an error message to show, or null when the value was accepted. */
  onSubmit: (text: string) => Promise<string | null>;
  onCancel: () => void;
  /** When given, a Delete button is shown (editing an existing entry). */
  onDelete?: () => void;
};

export function AmountModal({
  isVisible,
  title,
  inputLabel,
  unitLabel,
  keyboardType = 'decimal-pad',
  initialText,
  onSubmit,
  onCancel,
  onDelete,
}: AmountModalProps): React.JSX.Element {
  const theme = useTheme();
  const [text, setText] = useState(initialText);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isVisible) {
      setText(initialText);
      setErrorMessage(null);
    }
  }, [isVisible, initialText]);

  const handleSave = async (): Promise<void> => {
    setErrorMessage(await onSubmit(text));
  };

  return (
    <Modal transparent animationType="fade" visible={isVisible} onRequestClose={onCancel}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}>
        <View accessibilityViewIsModal style={[styles.sheet, { backgroundColor: theme.card }]}>
          <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
            {title}
          </Text>
          <View style={styles.inputRow}>
            <TextInput
              autoFocus
              accessibilityLabel={inputLabel}
              keyboardType={keyboardType}
              value={text}
              onChangeText={setText}
              onSubmitEditing={handleSave}
              style={[styles.input, { color: theme.text, borderColor: theme.track }]}
            />
            <Text style={[styles.unit, { color: theme.textMuted }]}>{unitLabel}</Text>
          </View>
          {errorMessage !== null && (
            <Text
              accessibilityLiveRegion="polite"
              accessibilityRole="alert"
              style={[styles.error, { color: theme.text }]}>
              {errorMessage}
            </Text>
          )}
          <View style={styles.buttons}>
            {onDelete !== undefined && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={en.entries.delete}
                onPress={onDelete}
                style={[styles.button, styles.outlinedButton, { borderColor: theme.track }]}>
                <Text style={[styles.buttonText, { color: theme.text }]}>{en.entries.delete}</Text>
              </Pressable>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={en.entries.cancel}
              onPress={onCancel}
              style={[styles.button, styles.outlinedButton, { borderColor: theme.track }]}>
              <Text style={[styles.buttonText, { color: theme.text }]}>{en.entries.cancel}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={en.entries.save}
              onPress={handleSave}
              style={[styles.button, { backgroundColor: theme.accent }]}>
              <Text style={[styles.buttonText, { color: theme.onAccent }]}>{en.entries.save}</Text>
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
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  input: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 20,
  },
  unit: { fontSize: 18 },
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
  buttonText: { fontSize: 16, fontWeight: '600' },
});
