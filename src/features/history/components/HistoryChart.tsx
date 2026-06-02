import { StyleSheet, Text, View } from 'react-native';
import { formatDayLabel } from '../../../lib/format';
import { useTheme } from '../../../theme/useTheme';
import { calculateBarFraction, calculateScaleMaxMl } from '../services/historyService';
import type { HistoryDay } from '../types';

const PLOT_HEIGHT = 160;
const PERCENT = 100;
/** Keeps a small but non-zero day visible as a sliver. */
const MIN_VISIBLE_FRACTION = 0.02;
const WEEK_BAR_GAP = 8;
const MONTH_BAR_GAP = 2;
const MAX_WEEK_BARS = 7;

type Props = {
  days: readonly HistoryDay[];
  goalMl: number;
  today: string;
  /** What the bars say, in words, for screen readers. */
  summary: string;
};

/** Bars for each day, scaled to the goal (or the best day, if higher), with a line at the goal. */
export function HistoryChart({ days, goalMl, today, summary }: Props): React.JSX.Element {
  const theme = useTheme();
  const scaleMaxMl = calculateScaleMaxMl(days, goalMl);
  const goalPercent = calculateBarFraction(goalMl, scaleMaxMl) * PERCENT;
  const gap = days.length > MAX_WEEK_BARS ? MONTH_BAR_GAP : WEEK_BAR_GAP;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={summary}
      style={[styles.card, { backgroundColor: theme.card }]}>
      <View style={[styles.plot, { gap }]}>
        {days.map(day => {
          const fraction = calculateBarFraction(day.totalMl, scaleMaxMl);
          const visible = day.totalMl > 0 ? Math.max(fraction, MIN_VISIBLE_FRACTION) : 0;
          return (
            <View key={day.localDate} style={styles.slot}>
              <View
                style={[
                  styles.bar,
                  {
                    height: `${visible * PERCENT}%`,
                    backgroundColor: day.localDate === today ? theme.text : theme.accent,
                  },
                ]}
              />
            </View>
          );
        })}
        <View
          pointerEvents="none"
          style={[styles.goalLine, { bottom: `${goalPercent}%`, borderColor: theme.textMuted }]}
        />
      </View>
      <View style={styles.axis}>
        <Text style={[styles.axisLabel, { color: theme.textMuted }]}>
          {formatDayLabel(days[0].localDate)}
        </Text>
        <Text style={[styles.axisLabel, { color: theme.textMuted }]}>
          {formatDayLabel(days[days.length - 1].localDate)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 16, gap: 8 },
  plot: { height: PLOT_HEIGHT, flexDirection: 'row', alignItems: 'flex-end' },
  slot: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  bar: { width: '100%', borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  goalLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderStyle: 'dashed',
  },
  axis: { flexDirection: 'row', justifyContent: 'space-between' },
  axisLabel: { fontSize: 12 },
});
