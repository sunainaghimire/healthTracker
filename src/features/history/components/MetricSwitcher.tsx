import { Pressable, StyleSheet, Text, View } from 'react-native';
import { en } from '../../../i18n/en';
import { useTheme } from '../../../theme/useTheme';
import { METRIC_LABELS } from '../services/metricFormat';
import { HISTORY_METRICS, type HistoryMetric } from '../types';

const MIN_TOUCH_TARGET = 48;

type Props = {
  metric: HistoryMetric;
  onChange: (metric: HistoryMetric) => void;
};

/** Chooses which metric History shows. The chosen one carries a check as well as a border, not color alone. */
export function MetricSwitcher({ metric, onChange }: Props): React.JSX.Element {
  const theme = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={en.history.switcherLabel}
      style={styles.group}>
      {HISTORY_METRICS.map(option => {
        const isSelected = option === metric;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityLabel={METRIC_LABELS[option]}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onChange(option)}
            style={[
              styles.option,
              isSelected ? styles.selected : styles.unselected,
              { borderColor: isSelected ? theme.accent : theme.track },
            ]}>
            <Text style={[styles.label, { color: theme.text }]}>
              {isSelected ? `✓ ${METRIC_LABELS[option]}` : METRIC_LABELS[option]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    borderRadius: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { borderWidth: 2 },
  unselected: { borderWidth: 1 },
  label: { fontSize: 16, fontWeight: '600' },
});
