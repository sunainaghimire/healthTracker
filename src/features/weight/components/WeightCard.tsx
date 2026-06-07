import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { UnitSystem } from '../../../lib/units';
import { useTheme } from '../../../theme/useTheme';
import {
  formatWeightChange,
  formatWeightValue,
  getUnitLabel,
  getUnitName,
} from '../services/weightFormat';
import { weightStrings } from '../strings';

const MIN_TOUCH_TARGET = 48;

type Props = {
  /** Latest weight in kilograms, or null when nothing is logged. */
  latestKg: number | null;
  /** Latest minus previous entry in kilograms, or null with fewer than two entries. */
  changeKg: number | null;
  unitSystem: UnitSystem;
  onLogWeight: () => void;
  onEditLatest: () => void;
};

function getTrendText(changeKg: number, unitSystem: UnitSystem): string {
  const change = formatWeightChange(changeKg, unitSystem);
  return change === null
    ? weightStrings.trendNoChange
    : weightStrings.trendSincePrevious(change, getUnitLabel(unitSystem));
}

/** Latest weight with a neutral change since the previous entry. No colors or judgment. */
export function WeightCard({
  latestKg,
  changeKg,
  unitSystem,
  onLogWeight,
  onEditLatest,
}: Props): React.JSX.Element {
  const theme = useTheme();
  const unitLabel = getUnitLabel(unitSystem);

  return (
    <View style={[styles.card, { backgroundColor: theme.card }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        {weightStrings.title}
      </Text>
      {latestKg === null ? (
        <Text style={[styles.hint, { color: theme.textMuted }]}>{weightStrings.emptyHint}</Text>
      ) : (
        <>
          <Text
            accessibilityLabel={weightStrings.latestAccessibilityLabel(
              formatWeightValue(latestKg, unitSystem),
              getUnitName(unitSystem),
            )}
            style={[styles.value, { color: theme.text }]}>
            {weightStrings.withUnit(formatWeightValue(latestKg, unitSystem), unitLabel)}
          </Text>
          {changeKg !== null && (
            <Text style={[styles.hint, { color: theme.textMuted }]}>
              {getTrendText(changeKg, unitSystem)}
            </Text>
          )}
        </>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={weightStrings.logAccessibilityLabel}
        onPress={onLogWeight}
        style={[styles.button, { backgroundColor: theme.accent }]}>
        <Text style={[styles.buttonText, { color: theme.onAccent }]}>
          {weightStrings.logButton}
        </Text>
      </Pressable>
      {latestKg !== null && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={weightStrings.editAccessibilityLabel}
          onPress={onEditLatest}
          style={styles.textButton}>
          <Text style={[styles.textButtonLabel, { color: theme.accent }]}>
            {weightStrings.editButton}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 20, gap: 12 },
  title: { fontSize: 20, fontWeight: '600' },
  value: { fontSize: 28, fontWeight: '700' },
  hint: { fontSize: 14 },
  button: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: 18, fontWeight: '600' },
  textButton: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textButtonLabel: { fontSize: 16, fontWeight: '600' },
});
