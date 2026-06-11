import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { en } from '../../../i18n/en';
import { useTheme } from '../../../theme/useTheme';
import { MAX_INTERVAL_HOURS, MIN_INTERVAL_HOURS } from '../constants';
import { useReminders, type ChangeResult } from '../hooks/useReminders';
import { reminderStrings } from '../strings';
import type { ReminderConfig } from '../types';
import { HourStepper } from './HourStepper';
import { weekdayName, WeekdayPicker } from './WeekdayPicker';

const MIN_TOUCH_TARGET = 48;

const formatInterval = (hours: number): string => `${hours} h`;

type RowProps = {
  name: string;
  summary: string;
  isEnabled: boolean;
  onToggle: (isEnabled: boolean) => void;
};

function ToggleRow({ name, summary, isEnabled, onToggle }: RowProps): React.JSX.Element {
  const theme = useTheme();
  return (
    <View style={styles.toggleRow}>
      <View style={styles.toggleText}>
        <Text style={[styles.name, { color: theme.text }]}>{name}</Text>
        <Text style={[styles.hint, { color: theme.textMuted }]}>{summary}</Text>
      </View>
      <Switch
        accessibilityLabel={reminderStrings.toggleAccessibilityLabel(name)}
        value={isEnabled}
        onValueChange={onToggle}
      />
    </View>
  );
}

/** Settings for the water, weigh-in and bedtime reminders. Everything is off until the user turns it on. */
export function RemindersSection(): React.JSX.Element {
  const theme = useTheme();
  const { state, change, reload } = useReminders();
  const [message, setMessage] = useState<string | null>(null);

  const apply = async (update: (config: ReminderConfig) => ReminderConfig): Promise<void> => {
    const result: ChangeResult = await change(update);
    setMessage(
      result === 'invalid'
        ? reminderStrings.invalidWater
        : result === 'failed'
          ? reminderStrings.saveFailed
          : null,
    );
    if (result === 'failed') {
      Alert.alert(en.errors.saveFailedTitle, reminderStrings.saveFailed);
    }
  };

  if (state.status === 'loading') {
    return (
      <Text accessibilityLiveRegion="polite" style={{ color: theme.textMuted }}>
        {en.status.loading}
      </Text>
    );
  }
  if (state.status === 'error') {
    return (
      <>
        <Text style={{ color: theme.textMuted }}>{en.status.loadFailedMessage}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={en.status.retry}
          onPress={reload}
          style={styles.retry}>
          <Text style={[styles.retryText, { color: theme.accent }]}>{en.status.retry}</Text>
        </Pressable>
      </>
    );
  }

  const { config, permission, wasCapped } = state;
  const { water, weighIn, bedtime } = config;
  const days = weighIn.weekdays.length === 0
    ? reminderStrings.noDays
    : weighIn.weekdays.map(day => weekdayName(day)).join(', ');

  return (
    <>
      <Text style={[styles.hint, { color: theme.textMuted }]}>{reminderStrings.hint}</Text>
      {permission === 'denied' && (
        <Text accessibilityLiveRegion="polite" style={[styles.hint, { color: theme.text }]}>
          {reminderStrings.deniedNote}
        </Text>
      )}

      <ToggleRow
        name={reminderStrings.water}
        summary={reminderStrings.waterSummary(
          reminderStrings.hourLabel(water.startHour),
          reminderStrings.hourLabel(water.endHour),
          water.intervalHours,
        )}
        isEnabled={water.isEnabled}
        onToggle={isEnabled => apply(c => ({ ...c, water: { ...c.water, isEnabled } }))}
      />
      {water.isEnabled && (
        <View style={styles.controls}>
          <HourStepper
            label={reminderStrings.start}
            hour={water.startHour}
            onChange={startHour => apply(c => ({ ...c, water: { ...c.water, startHour } }))}
          />
          <HourStepper
            label={reminderStrings.end}
            hour={water.endHour}
            onChange={endHour => apply(c => ({ ...c, water: { ...c.water, endHour } }))}
          />
          <HourStepper
            label={reminderStrings.every}
            hour={water.intervalHours}
            min={MIN_INTERVAL_HOURS}
            max={MAX_INTERVAL_HOURS}
            formatValue={formatInterval}
            onChange={intervalHours =>
              apply(c => ({ ...c, water: { ...c.water, intervalHours } }))
            }
          />
          {wasCapped && <Text style={[styles.hint, { color: theme.text }]}>{reminderStrings.cappedNote}</Text>}
        </View>
      )}

      <ToggleRow
        name={reminderStrings.weighIn}
        summary={reminderStrings.weighInSummary(days, reminderStrings.hourLabel(weighIn.hour))}
        isEnabled={weighIn.isEnabled}
        onToggle={isEnabled => apply(c => ({ ...c, weighIn: { ...c.weighIn, isEnabled } }))}
      />
      {weighIn.isEnabled && (
        <View style={styles.controls}>
          <WeekdayPicker
            selected={weighIn.weekdays}
            onChange={weekdays => apply(c => ({ ...c, weighIn: { ...c.weighIn, weekdays } }))}
          />
          <HourStepper
            label={reminderStrings.at}
            hour={weighIn.hour}
            onChange={hour => apply(c => ({ ...c, weighIn: { ...c.weighIn, hour } }))}
          />
        </View>
      )}

      <ToggleRow
        name={reminderStrings.bedtime}
        summary={reminderStrings.bedtimeSummary(reminderStrings.hourLabel(bedtime.hour))}
        isEnabled={bedtime.isEnabled}
        onToggle={isEnabled => apply(c => ({ ...c, bedtime: { ...c.bedtime, isEnabled } }))}
      />
      {bedtime.isEnabled && (
        <View style={styles.controls}>
          <HourStepper
            label={reminderStrings.at}
            hour={bedtime.hour}
            onChange={hour => apply(c => ({ ...c, bedtime: { ...c.bedtime, hour } }))}
          />
        </View>
      )}

      {message !== null && (
        <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={{ color: theme.text }}>
          {message}
        </Text>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  toggleText: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600' },
  hint: { fontSize: 14 },
  controls: { gap: 8, paddingLeft: 4 },
  retry: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' },
  retryText: { fontSize: 16, fontWeight: '600' },
});
