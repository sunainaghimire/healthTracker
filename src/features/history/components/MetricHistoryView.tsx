import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ScreenMessage } from '../../../components/ScreenMessage';
import { en } from '../../../i18n/en';
import { formatDayLabel } from '../../../lib/format';
import type { UnitSystem } from '../../../lib/units';
import { useTheme } from '../../../theme/useTheme';
import { useMetricHistory } from '../hooks/useMetricHistory';
import { formatSeriesValue, METRIC_LABELS, MOOD_SCALE_MAX } from '../services/metricFormat';
import { calculateLoggedAverage, loggedValues } from '../services/seriesService';
import type { HistoryMetric, HistoryPeriod } from '../types';
import { SeriesChart } from './SeriesChart';

const ROW_HEIGHT = 48;
const ROW_GAP = 8;

type Props = {
  metric: Exclude<HistoryMetric, 'water'>;
  period: HistoryPeriod;
  periodLabel: string;
  /** Today's local date. */
  today: string;
  unitSystem: UnitSystem;
  isActive: boolean;
};

type RowProps = { label: string; isToday: boolean; valueText: string | null };

const DayRow = memo(function SeriesDayRow({ label, isToday, valueText }: RowProps): React.JSX.Element {
  const theme = useTheme();
  const text = valueText ?? en.history.noEntries;
  return (
    <View
      accessible
      accessibilityLabel={en.history.dayRow(label, text)}
      style={[styles.row, { backgroundColor: theme.card }]}>
      <Text style={[styles.day, { color: theme.text }, isToday && styles.today]}>{label}</Text>
      <Text style={[styles.value, { color: valueText === null ? theme.textMuted : theme.text }]}>
        {text}
      </Text>
    </View>
  );
});

/** Chart, text summary and day list for steps, sleep, weight or mood. Water has its own richer view. */
export function MetricHistoryView({
  metric,
  period,
  periodLabel,
  today,
  unitSystem,
  isActive,
}: Props): React.JSX.Element {
  const theme = useTheme();
  const { state, reload } = useMetricHistory({ metric, period, endDate: today, isActive });

  if (state.status === 'loading') {
    return <ScreenMessage isBusy title={en.status.loading} />;
  }
  if (state.status === 'error') {
    return (
      <ScreenMessage
        title={en.status.loadFailedTitle}
        message={en.status.loadFailedMessage}
        actionLabel={en.status.retry}
        onAction={reload}
      />
    );
  }

  const { days, goal } = state;
  const label = METRIC_LABELS[metric];
  const average = calculateLoggedAverage(days);
  const summary =
    average === null
      ? en.history.seriesNoData(label, periodLabel)
      : en.history.seriesSummary(
          label,
          periodLabel,
          formatSeriesValue(metric, average, unitSystem),
          loggedValues(days).length,
        );

  return (
    <View style={styles.container}>
      <SeriesChart
        days={days}
        goal={goal}
        fixedMax={metric === 'mood' ? MOOD_SCALE_MAX : null}
        today={today}
        summary={summary}
      />
      {average === null && (
        <Text style={[styles.hint, { color: theme.textMuted }]}>{en.history.seriesEmpty}</Text>
      )}
      <View style={styles.list}>
        {[...days].reverse().map(day => (
          <DayRow
            key={day.localDate}
            label={day.localDate === today ? en.history.today : formatDayLabel(day.localDate)}
            isToday={day.localDate === today}
            valueText={day.value === null ? null : formatSeriesValue(metric, day.value, unitSystem)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16 },
  hint: { fontSize: 14 },
  list: { gap: ROW_GAP },
  row: {
    minHeight: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  day: { fontSize: 16 },
  today: { fontWeight: '700' },
  value: { fontSize: 16, fontWeight: '600' },
});
