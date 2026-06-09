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
| 1 | Bucketing and series services     | Done (`seriesService`, gaps kept as empty days) |
| 2 | Repository range queries          | Done (`getDailyValues` on steps, sleep, weight, mood; water has its own) |
| 3 | Hooks                             | Done (`useMetricHistory`; no `useDayEntries` yet) |
| 4 | Chart with text alternative       | Done (hand-drawn bars, no chart library) |
| 5 | Day list and Day Detail           | Water only; other metrics have a read-only day list |
| 6 | Metric switcher and range toggle  | Done (last 7 or 30 days) |

Note: the `feature/water-log` branch already has 7 and 30 day water bars and a Day Detail; generalize it to all
metrics once the rule of three is met.

## 9. Open questions

- Which chart library: react-native-gifted-charts or victory-native? (CLAUDE.md lists both; decide before adding.)
- Does "month" mean the calendar month or the last 30 days?
- Can the user add an entry to a past day from Day Detail? (Open on the water-log branch too.)

## 10. Implemented so far

- A metric switcher (water, steps, sleep, weight, mood) and the existing 7 or 30 day toggle. The chosen option carries a
  check as well as a border.
- Water keeps its richer view (chart, summary, tappable days, Day Detail edit and delete).
- Steps, sleep, weight and mood share a series view: bars for each day with a value, empty slots for days with nothing
  logged (a gap, not a zero), a dashed goal line for steps and sleep, a fixed 1 to 5 scale for mood, a spoken text
  summary (average over the days logged), and a read-only day list newest first.
- Daily values come from a new `getDailyValues(range)` on each repository: steps take the day total, sleep sums
  sessions, weight and mood take the latest entry of the day. Weight shows the latest of the day in the chosen unit and
  mood never exposes notes. The values are shown without logging them.

## 11. Remaining work

- Day Detail (edit and delete past days) for steps, sleep, weight and mood. Today they can only be changed from Home.
- Weight as a 7-day average trend, as the breakdown asks (today it is the latest value of each day).
- Calendar week or month (open question), chart library decision (hand-drawn bars for now), week start by locale.
- Past goals: charts use the current goal, not the goal that applied that day.
- Tests: none written on request. Needed: series bucketing and gaps, aggregation per metric (SQL and test doubles),
  switcher changes the view, empty and error states.
