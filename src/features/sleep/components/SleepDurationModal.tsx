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
import type { DurationInputTexts } from '../services/sleepFormat';
import { sleepStrings } from '../strings';

const MIN_TOUCH_TARGET = 48;

export type SleepDurationModalProps = {
  isVisible: boolean;
  title: string;
  hoursLabel: string;
  minutesLabel: string;
  initialTexts: DurationInputTexts;
  /** Returns an error message to show, or null when the value was accepted. */
  onSubmit: (hoursText: string, minutesText: string) => Promise<string | null>;
  onCancel: () => void;
  /** When given, a Delete button is shown (editing an existing session). */
  onDelete?: () => void;
};

type FieldProps = {
  label: string;
  unit: string;
  value: string;
  autoFocus?: boolean;
  onChangeText: (text: string) => void;
  onSubmitEditing?: () => void;
};

function DurationField({ label, unit, ...inputProps }: FieldProps): React.JSX.Element {
  const theme = useTheme();
  return (
    <View style={styles.field}>
      <TextInput
        accessibilityLabel={label}
        keyboardType="number-pad"
        placeholder="0"
        placeholderTextColor={theme.textMuted}
        style={[styles.input, { color: theme.text, borderColor: theme.track }]}
        {...inputProps}
      />
      <Text style={[styles.unit, { color: theme.textMuted }]}>{unit}</Text>
    </View>
  );
}

/** Asks for a sleep length as hours and minutes. */
export function SleepDurationModal({
  isVisible,
  title,
  hoursLabel,
  minutesLabel,
  initialTexts,
  onSubmit,
  onCancel,
  onDelete,
}: SleepDurationModalProps): React.JSX.Element {
  const theme = useTheme();
  const [hoursText, setHoursText] = useState(initialTexts.hours);
  const [minutesText, setMinutesText] = useState(initialTexts.minutes);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isVisible) {
      setHoursText(initialTexts.hours);
      setMinutesText(initialTexts.minutes);
      setErrorMessage(null);
    }
  }, [isVisible, initialTexts.hours, initialTexts.minutes]);

  const handleSave = async (): Promise<void> => {
    setErrorMessage(await onSubmit(hoursText, minutesText));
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
            <DurationField
              autoFocus
              label={hoursLabel}
              unit={sleepStrings.hoursUnit}
              value={hoursText}
              onChangeText={setHoursText}
            />
            <DurationField
              label={minutesLabel}
              unit={sleepStrings.minutesUnit}
              value={minutesText}
              onChangeText={setMinutesText}
              onSubmitEditing={handleSave}
            />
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
  inputRow: { flexDirection: 'row', gap: 16 },
  field: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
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
