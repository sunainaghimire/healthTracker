import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BackHandler,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ListRenderItem,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenMessage } from '../components/ScreenMessage';
import { DayDetailScreen } from './DayDetailScreen';
import { useCurrentLocalDate, useWaterRepository } from '../features/entries';
import {
  buildChartSummary,
  HISTORY_PERIOD_DAYS,
  HistoryChart,
  HistoryDayRow,
  MetricHistoryView,
  MetricSwitcher,
  PeriodToggle,
  useWaterHistory,
  type HistoryDay,
  type HistoryMetric,
  type HistoryPeriod,
} from '../features/history';
import { en } from '../i18n/en';
import type { UnitSystem } from '../lib/units';
import { useTheme } from '../theme/useTheme';

const SCREEN_PADDING = 16;
const ROW_GAP = 8;
/** Shown to callbacks while data is still loading; never displayed. */
const PLACEHOLDER_UNIT_SYSTEM: UnitSystem = 'metric';

const PERIOD_LABELS: Record<HistoryPeriod, string> = {
  week: en.history.week,
  month: en.history.month,
};

const keyExtractor = (day: HistoryDay): string => day.localDate;

type Props = {
  /** True while this tab is showing; the data reloads each time it becomes true. */
  isActive: boolean;
};

export function HistoryScreen({ isActive }: Props): React.JSX.Element {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const today = useCurrentLocalDate();
  const [period, setPeriod] = useState<HistoryPeriod>('week');
  const [metric, setMetric] = useState<HistoryMetric>('water');
  const { state, reload } = useWaterHistory(useWaterRepository(), {
    period,
    endDate: today,
    isActive,
  });
  const unitSystem = state.status === 'ready' ? state.unitSystem : PLACEHOLDER_UNIT_SYSTEM;
  const [openDate, setOpenDate] = useState<string | null>(null);

  const openDay = useCallback((day: HistoryDay): void => setOpenDate(day.localDate), []);
  // Entries may have been changed in the detail view, so reload the totals when coming back.
  const closeDay = useCallback((): void => {
    setOpenDate(null);
    reload();
  }, [reload]);

  useEffect(() => {
    if (openDate === null) {
      return undefined;
    }
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      closeDay();
      return true;
    });
    return () => subscription.remove();
  }, [openDate, closeDay]);

  const newestFirst = useMemo(
    () => (state.status === 'ready' ? [...state.days].reverse() : []),
    [state],
  );
  const renderDay = useCallback<ListRenderItem<HistoryDay>>(
    ({ item }) => (
      <HistoryDayRow
        day={item}
        unitSystem={unitSystem}
        isToday={item.localDate === today}
        onPress={openDay}
      />
    ),
    [unitSystem, today, openDay],
  );

  if (openDate !== null) {
    return <DayDetailScreen localDate={openDate} onBack={closeDay} />;
  }

  if (metric !== 'water') {
    return (
      <ScrollView
        style={{ backgroundColor: theme.background }}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + SCREEN_PADDING, paddingBottom: insets.bottom + SCREEN_PADDING },
        ]}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
            {en.history.title}
          </Text>
          <MetricSwitcher metric={metric} onChange={setMetric} />
          <PeriodToggle period={period} onChange={setPeriod} />
        </View>
        <MetricHistoryView
          metric={metric}
          period={period}
          periodLabel={PERIOD_LABELS[period]}
          today={today}
          unitSystem={unitSystem}
          isActive={isActive}
        />
      </ScrollView>
    );
  }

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

  const hasAnyWater = state.days.some(day => day.totalMl > 0);
  const header = (
    <View style={styles.header}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        {en.history.title}
      </Text>
      <MetricSwitcher metric={metric} onChange={setMetric} />
      <PeriodToggle period={period} onChange={setPeriod} />
      <HistoryChart
        days={state.days}
        goalMl={state.goalMl}
        today={today}
        summary={buildChartSummary(state.days, state.unitSystem, PERIOD_LABELS[period])}
      />
      {!hasAnyWater && (
        <Text style={[styles.hint, { color: theme.textMuted }]}>{en.history.empty}</Text>
      )}
    </View>
  );

  return (
    <FlatList
      style={{ backgroundColor: theme.background }}
      data={newestFirst}
      keyExtractor={keyExtractor}
      renderItem={renderDay}
      ListHeaderComponent={header}
      ItemSeparatorComponent={RowSeparator}
      initialNumToRender={HISTORY_PERIOD_DAYS.month}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + SCREEN_PADDING, paddingBottom: insets.bottom + SCREEN_PADDING },
      ]}
    />
  );
}

function RowSeparator(): React.JSX.Element {
  return <View style={styles.rowSeparator} />;
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: SCREEN_PADDING },
  header: { gap: SCREEN_PADDING, marginBottom: SCREEN_PADDING },
  title: { fontSize: 32, fontWeight: '700' },
  hint: { fontSize: 14 },
  rowSeparator: { height: ROW_GAP },
});
