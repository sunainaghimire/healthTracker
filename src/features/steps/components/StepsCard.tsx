import { Pressable, StyleSheet, Text, View } from 'react-native';
import { en } from '../../../i18n/en';
import { useTheme } from '../../../theme/useTheme';
import { formatSteps, getSourceLabel } from '../services/stepsFormat';
import type { StepsSource } from '../types';

const MIN_TOUCH_TARGET = 48;
const PROGRESS_MAX_PERCENT = 100;

type Props = {
  steps: number;
  goal: number;
  /** 0..1, already capped. */
  progress: number;
  /** Where today's total came from; imported totals are labelled. */
  source: StepsSource | null;
  onLogSteps: () => void;
  onEditGoal: () => void;
};

export function StepsCard({
  steps,
  goal,
  progress,
  source,
  onLogSteps,
  onEditGoal,
}: Props): React.JSX.Element {
  const theme = useTheme();
  const summary = en.steps.progress(formatSteps(steps), formatSteps(goal));
  const progressPercent = Math.round(progress * PROGRESS_MAX_PERCENT);
  const sourceLabel = source === null ? null : getSourceLabel(source);
  const hasSteps = source !== null;

  return (
    <View style={[styles.card, { backgroundColor: theme.card }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        {en.steps.title}
      </Text>
      <View style={styles.summaryRow}>
        <Text style={[styles.summary, { color: theme.text }]}>{summary}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={en.steps.editGoalAccessibilityLabel}
          onPress={onEditGoal}
          style={styles.textButton}>
          <Text style={[styles.textButtonLabel, { color: theme.accent }]}>
            {en.steps.editGoal}
          </Text>
        </Pressable>
      </View>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={summary}
        accessibilityValue={{ min: 0, max: PROGRESS_MAX_PERCENT, now: progressPercent }}
        style={[styles.track, { backgroundColor: theme.track }]}>
        <View
          style={[styles.fill, { backgroundColor: theme.accent, width: `${progressPercent}%` }]}
        />
      </View>
      {sourceLabel !== null && (
        <Text style={[styles.hint, { color: theme.textMuted }]}>{sourceLabel}</Text>
      )}
      {!hasSteps && (
        <Text style={[styles.hint, { color: theme.textMuted }]}>{en.steps.emptyHint}</Text>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={hasSteps ? en.steps.editAccessibilityLabel : en.steps.logAccessibilityLabel}
        onPress={onLogSteps}
        style={[styles.button, { backgroundColor: theme.accent }]}>
        <Text style={[styles.buttonText, { color: theme.onAccent }]}>
          {hasSteps ? en.steps.editButton : en.steps.logButton}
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
  track: { height: 12, borderRadius: 6, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 6 },
  hint: { fontSize: 14 },
  button: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: 18, fontWeight: '600' },
});
