import { StyleSheet, Switch, Text, Pressable, View } from 'react-native';
import { en } from '../../../i18n/en';
import { formatNumber } from '../../../lib/format';
import { useTheme } from '../../../theme/useTheme';

const MIN_TOUCH_TARGET = 48;
const PROGRESS_MAX_PERCENT = 100;

type Props = {
  totalMl: number;
  goalMl: number;
  /** 0..1, already capped. */
  progress: number;
  quickAddAmountsMl: readonly number[];
  isReminderEnabled: boolean;
  onQuickAdd: (amountMl: number) => void;
  onCustomAdd: () => void;
  onEditGoal: () => void;
  onToggleReminder: (isEnabled: boolean) => void;
};

export function WaterCard({
  totalMl,
  goalMl,
  progress,
  quickAddAmountsMl,
  isReminderEnabled,
  onQuickAdd,
  onCustomAdd,
  onEditGoal,
  onToggleReminder,
}: Props): React.JSX.Element {
  const theme = useTheme();
  const summary = en.water.progress(formatNumber(totalMl), formatNumber(goalMl));
  const progressPercent = Math.round(progress * PROGRESS_MAX_PERCENT);

  return (
    <View style={[styles.card, { backgroundColor: theme.card }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        {en.water.title}
      </Text>
      <View style={styles.summaryRow}>
        <Text style={[styles.summary, { color: theme.text }]}>{summary}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={en.water.editGoalAccessibilityLabel}
          onPress={onEditGoal}
          style={styles.textButton}>
          <Text style={[styles.textButtonLabel, { color: theme.accent }]}>
            {en.water.editGoal}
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
          style={[
            styles.fill,
            { backgroundColor: theme.accent, width: `${progressPercent}%` },
          ]}
        />
      </View>
      {totalMl === 0 && (
        <Text style={[styles.hint, { color: theme.textMuted }]}>{en.water.emptyHint}</Text>
      )}
      <View style={styles.buttons}>
        {quickAddAmountsMl.map(amountMl => (
          <Pressable
            key={amountMl}
            accessibilityRole="button"
            accessibilityLabel={en.water.quickAddAccessibilityLabel(amountMl)}
            onPress={() => onQuickAdd(amountMl)}
            style={[styles.button, { backgroundColor: theme.accent }]}>
            <Text style={[styles.buttonText, { color: theme.onAccent }]}>
              {en.water.quickAddLabel(amountMl)}
            </Text>
          </Pressable>
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={en.water.customAccessibilityLabel}
          onPress={onCustomAdd}
          style={[styles.button, styles.outlinedButton, { borderColor: theme.accent }]}>
          <Text style={[styles.buttonText, { color: theme.text }]}>{en.water.customButton}</Text>
        </Pressable>
      </View>
      <View style={styles.reminderRow}>
        <View style={styles.reminderText}>
          <Text style={[styles.reminderLabel, { color: theme.text }]}>
            {en.water.reminderToggleLabel}
          </Text>
          <Text style={[styles.hint, { color: theme.textMuted }]}>
            {en.water.reminderToggleHint}
          </Text>
        </View>
        <Switch
          accessibilityLabel={en.water.reminderToggleLabel}
          value={isReminderEnabled}
          onValueChange={onToggleReminder}
        />
      </View>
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
  buttons: { flexDirection: 'row', gap: 12 },
  button: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlinedButton: { borderWidth: 2 },
  buttonText: { fontSize: 18, fontWeight: '600' },
  reminderRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  reminderText: { flex: 1 },
  reminderLabel: { fontSize: 16 },
});
