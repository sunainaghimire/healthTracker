import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { en } from '../../../i18n/en';
import { useTheme } from '../../../theme/useTheme';
import { useCurrentLocalDate, useRefreshWhenActive } from '../../entries';
import { MOOD_NOTE_MAX_LENGTH } from '../constants';
import { useMoodLog, type SaveMoodResult } from '../hooks/useMoodLog';
import { useMoodRepository } from '../MoodRepositoryContext';
import { moodStrings } from '../strings';
import type { MoodLevel } from '../types';
import { MoodNoteField } from './MoodNoteField';
import { MoodSelector } from './MoodSelector';

const MIN_TOUCH_TARGET = 48;

type Props = {
  /** True while Home is showing; mood refreshes quietly each time it becomes true again. */
  isActive?: boolean;
};

function getFailureMessage(result: SaveMoodResult): string | null {
  if (result.isSaved) {
    return null;
  }
  switch (result.reason) {
    case 'note_too_long':
      return moodStrings.noteTooLong(MOOD_NOTE_MAX_LENGTH);
    case 'mood_out_of_range':
      return moodStrings.invalidMood;
    default:
      return en.errors.saveFailed;
  }
}

/** Today's mood on Home: pick, change or clear it, and add an optional note. */
export function MoodSection({ isActive = true }: Props): React.JSX.Element {
  const theme = useTheme();
  const log = useMoodLog(useMoodRepository(), useCurrentLocalDate());
  const { state, saveMood, saveNote, deleteMood, reload, refresh } = log;
  useRefreshWhenActive(isActive, refresh);

  const select = async (mood: MoodLevel): Promise<void> => {
    const message = getFailureMessage(await saveMood(mood));
    if (message !== null) {
      Alert.alert(en.errors.saveFailedTitle, message);
    }
  };
  const clear = async (): Promise<void> => {
    if (!(await deleteMood())) {
      Alert.alert(en.errors.saveFailedTitle, en.errors.saveFailed);
    }
  };

  if (state.status === 'loading') {
    return (
      <View style={[styles.card, { backgroundColor: theme.card }]}>
        <Text accessibilityLiveRegion="polite" style={{ color: theme.textMuted }}>
          {en.status.loading}
        </Text>
      </View>
    );
  }
  if (state.status === 'error') {
    return (
      <View style={[styles.card, { backgroundColor: theme.card }]}>
        <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
          {moodStrings.title}
        </Text>
        <Text style={{ color: theme.textMuted }}>{en.status.loadFailedMessage}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={en.status.retry}
          onPress={reload}
          style={styles.action}>
          <Text style={[styles.actionLabel, { color: theme.accent }]}>{en.status.retry}</Text>
        </Pressable>
      </View>
    );
  }

  const entry = state.entry;
  return (
    <View style={[styles.card, { backgroundColor: theme.card }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        {moodStrings.title}
      </Text>
      <Text accessibilityLiveRegion="polite" style={{ color: theme.textMuted }}>
        {entry === null ? moodStrings.prompt : moodStrings.logged(moodStrings.levels[entry.value])}
      </Text>
      <MoodSelector selected={entry?.value ?? null} onSelect={select} />
      {entry !== null && (
        <>
          <MoodNoteField
            key={entry.id}
            initialNote={entry.note ?? ''}
            onSave={async note => getFailureMessage(await saveNote(note))}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={moodStrings.clearAccessibilityLabel}
            onPress={clear}
            style={styles.action}>
            <Text style={[styles.actionLabel, { color: theme.accent }]}>{moodStrings.clear}</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 20, gap: 12 },
  title: { fontSize: 20, fontWeight: '600' },
  action: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' },
  actionLabel: { fontSize: 16, fontWeight: '600' },
});
