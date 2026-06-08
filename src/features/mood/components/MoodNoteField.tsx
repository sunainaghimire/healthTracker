import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme } from '../../../theme/useTheme';
import { MOOD_NOTE_MAX_LENGTH } from '../constants';
import { moodStrings } from '../strings';

const MIN_TOUCH_TARGET = 48;
const INPUT_MIN_HEIGHT = 72;

type Props = {
  initialNote: string;
  /** Resolves to an error message to show, or null when the note was saved. */
  onSave: (note: string) => Promise<string | null>;
};

/** The optional private note, with a character counter. Over-long text is blocked on save. */
export function MoodNoteField({ initialNote, onSave }: Props): React.JSX.Element {
  const theme = useTheme();
  const [text, setText] = useState(initialNote);
  const [error, setError] = useState<string | null>(null);
  const isTooLong = text.length > MOOD_NOTE_MAX_LENGTH;

  const save = async (): Promise<void> => {
    setError(await onSave(text));
  };

  return (
    <View style={styles.container}>
      <TextInput
        accessibilityLabel={moodStrings.noteLabel}
        placeholder={moodStrings.notePlaceholder}
        placeholderTextColor={theme.textMuted}
        value={text}
        onChangeText={setText}
        multiline
        style={[styles.input, { color: theme.text, borderColor: theme.track }]}
      />
      <Text
        accessibilityLiveRegion="polite"
        style={{ color: isTooLong ? theme.text : theme.textMuted }}>
        {isTooLong
          ? moodStrings.noteTooLong(MOOD_NOTE_MAX_LENGTH)
          : moodStrings.noteCounter(text.length, MOOD_NOTE_MAX_LENGTH)}
      </Text>
      {error !== null && (
        <Text accessibilityLiveRegion="polite" style={{ color: theme.text }}>
          {error}
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={moodStrings.saveNote}
        accessibilityState={{ disabled: isTooLong }}
        disabled={isTooLong}
        onPress={save}
        style={styles.button}>
        <Text style={[styles.buttonLabel, { color: theme.accent }]}>{moodStrings.saveNote}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  input: {
    minHeight: INPUT_MIN_HEIGHT,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  button: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' },
  buttonLabel: { fontSize: 16, fontWeight: '600' },
});
