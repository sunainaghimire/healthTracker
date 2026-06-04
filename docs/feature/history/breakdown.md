# History and Day Detail: feature breakdown

Source: `CLAUDE.md` and `CONTEXT.md` (sections 3, 4, 5, 6, 7, 13, 14).

## 1. Behavior

- **Metric switcher:** water, steps, weight, sleep, mood.
- **Range toggle:** week or month. Week start follows device locale (Sunday or Monday).
- **Chart:** simple line or bar, clear axis labels, today highlighted, goal shown where one exists.
- **Text alternative:** every chart has a text summary or table for screen readers.
- **Day list:** days with entries; tap a day to open Day Detail.
- **Day Detail:** all entries for that day, with edit and delete. Deletes are permanent.
- **Weight:** shown as a 7-day average trend, neutral framing.
- **Past days:** entries can be edited after the fact.

## 2. Data

- Reads aggregated daily buckets per metric and range; never raw rows for years of data.
- Aggregation rules per metric: water and sleep sum, steps take the day total, weight takes latest-of-day (plus the
  trend), mood takes latest-of-day.

## 3. Layers

| Layer      | Location                     | Job                                                             |
|------------|------------------------------|-----------------------------------------------------------------|
| Repository | `db/`                        | `getDailySummaries(range, type)`, entries by `localDate`        |
| Service    | `features/history/services/` | Pure rules: bucket by day/week, week boundaries, chart series   |
| Hooks      | `features/history/hooks/`    | `useHistorySeries`, `useDayEntries`                             |
| Components | `features/history/components/` | `MetricSwitcher`, `RangeToggle`, `HistoryChart`, `DayList`, `DayDetail` |
| Units      | `lib/units`                  | Display conversion                                              |
| Routes     | `app/(tabs)/history.tsx`     | Thin composition only                                           |

## 4. Screens and states

- **History tab:** switcher, toggle, chart, day list.
- **Day Detail:** entries list with edit and delete; edit opens the shared add/edit modal.
- **Every screen:** loading, empty ("nothing logged yet" with a path to add), and error states.

## 5. Edge cases

- Years of data (aggregate before rendering; list virtualized with `FlatList`)
- Days with no data (gaps in charts, not zeros)
- Week start differences by locale
- Timezone change or daylight saving (use stored `localDate`, never recompute from UTC)
- Switching unit systems with existing data
- Deleting the last entry of a day
- Entries edited from Day Detail must refresh Home

## 6. Accessibility and privacy

- Charts expose a text summary; points are reachable by screen reader.
- Not color alone: use shapes, patterns or labels. 44×44 pt targets, font scaling, light and dark mode.
- All strings through i18n. Never log charted values.

## 7. Tests

- **Unit:** bucketing, week boundaries for both week starts, DST days, gap handling, aggregation per metric.
- **Component:** toggle changes the series, tapping a day opens detail, delete updates the list, empty and error states.
- **E2E (Maestro):** log an entry, see it in History, edit it from Day Detail.

## 8. Build order and status

| # | Step                              | Status      |
|---|-----------------------------------|-------------|
| 1 | Bucketing and series services     | Not started |
| 2 | Repository range queries          | Not started |
| 3 | Hooks                             | Not started |
| 4 | Chart with text alternative       | Not started |
| 5 | Day list and Day Detail           | Not started |
| 6 | Metric switcher and range toggle  | Not started |

Note: the `feature/water-log` branch already has 7 and 30 day water bars and a Day Detail; generalize it to all
metrics once the rule of three is met.

## 9. Open questions

- Which chart library: react-native-gifted-charts or victory-native? (CLAUDE.md lists both; decide before adding.)
- Does "month" mean the calendar month or the last 30 days?
- Can the user add an entry to a past day from Day Detail? (Open on the water-log branch too.)
