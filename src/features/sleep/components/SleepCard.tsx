import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ProgressBar } from '../../../components/ProgressBar';
import { formatTime } from '../../../lib/format';
import { useTheme } from '../../../theme/useTheme';
import {
  formatSleepDuration,
  formatSleepDurationSpoken,
  getSleepSourceLabel,
} from '../services/sleepFormat';
import { sleepStrings } from '../strings';
import type { SleepEntry } from '../types';

const MIN_TOUCH_TARGET = 48;

type Props = {
  /** Total minutes across today's sessions. Shown as is, even above the goal. */
  totalMinutes: number;
  goalMinutes: number;
  /** 0..1, already capped. */
  progress: number;
  sessions: readonly SleepEntry[];
  onLogSleep: () => void;
  onEditSession: (entry: SleepEntry) => void;
  onEditGoal: () => void;
};

type SessionRowProps = {
  entry: SleepEntry;
  onPress: (entry: SleepEntry) => void;
};

function SessionRow({ entry, onPress }: SessionRowProps): React.JSX.Element {
  const theme = useTheme();
  const sourceLabel = getSleepSourceLabel(entry.source);
  const label = sleepStrings.editSessionAccessibilityLabel(
    formatSleepDurationSpoken(entry.value),
    formatTime(entry.recordedAt),
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => onPress(entry)}
      style={[styles.sessionRow, { borderColor: theme.track }]}>
      <Text style={[styles.sessionDuration, { color: theme.text }]}>
        {formatSleepDuration(entry.value)}
      </Text>
      <Text style={[styles.hint, { color: theme.textMuted }]}>
        {sourceLabel === null
          ? formatTime(entry.recordedAt)
          : `${formatTime(entry.recordedAt)} · ${sourceLabel}`}
      </Text>
    </Pressable>
  );
}

export function SleepCard({
  totalMinutes,
  goalMinutes,
  progress,
  sessions,
  onLogSleep,
  onEditSession,
  onEditGoal,
}: Props): React.JSX.Element {
  const theme = useTheme();
  const summary = sleepStrings.progress(
    formatSleepDuration(totalMinutes),
    formatSleepDuration(goalMinutes),
  );
  const spokenSummary = sleepStrings.progressAccessibilityLabel(
    formatSleepDurationSpoken(totalMinutes),
    formatSleepDurationSpoken(goalMinutes),
  );
  const hasSleep = sessions.length > 0;
  const isGoalReached = hasSleep && totalMinutes >= goalMinutes;

  return (
    <View style={[styles.card, { backgroundColor: theme.card }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        {sleepStrings.title}
      </Text>
      <View style={styles.summaryRow}>
        <Text accessibilityLabel={spokenSummary} style={[styles.summary, { color: theme.text }]}>
          {summary}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={sleepStrings.editGoalAccessibilityLabel}
          onPress={onEditGoal}
          style={styles.textButton}>
          <Text style={[styles.textButtonLabel, { color: theme.accent }]}>
            {sleepStrings.editGoal}
          </Text>
        </Pressable>
      </View>
      <ProgressBar progress={progress} label={spokenSummary} />
      {isGoalReached && (
        <Text style={[styles.hint, { color: theme.textMuted }]}>{sleepStrings.goalReached}</Text>
      )}
      {!hasSleep && (
        <Text style={[styles.hint, { color: theme.textMuted }]}>{sleepStrings.emptyHint}</Text>
      )}
      {sessions.map(entry => (
        <SessionRow key={entry.id} entry={entry} onPress={onEditSession} />
      ))}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={sleepStrings.logAccessibilityLabel}
        onPress={onLogSleep}
        style={[styles.button, { backgroundColor: theme.accent }]}>
        <Text style={[styles.buttonText, { color: theme.onAccent }]}>
          {sleepStrings.logButton}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 20, gap: 12 },
  title: { fontSize: 20, fontWeight: '600' },
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  summary: { flexShrink: 1, fontSize: 28, fontWeight: '700' },
  textButton: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textButtonLabel: { fontSize: 16, fontWeight: '600' },
  hint: { fontSize: 14 },
  sessionRow: {
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    borderBottomWidth: 1,
  },
  sessionDuration: { fontSize: 18, fontWeight: '600' },
  button: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: 18, fontWeight: '600' },
});
