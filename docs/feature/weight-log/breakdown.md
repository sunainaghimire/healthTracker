# Weight log: feature breakdown

Source: `CLAUDE.md` and `CONTEXT.md` (sections 3, 4, 5, 8, 11, 14).

## 1. Behavior

- **Entry:** numeric weight with a time (defaults to now). One or more entries per day are allowed.
- **Valid range:** 20–400 kg. Anything outside that is rejected with a friendly message and not stored. Validate range
  only; never comment on health implications.
- **Daily value:** the latest entry of the day. All entries are kept.
- **Trend:** shown as a 7-day average rather than emphasizing single readings. The trend is neutral: no good or bad
  framing, no color judgments.
- **Goal:** none by default. An optional target weight, user editable.
- **Speed rule:** logging takes under 10 seconds and at most 3 taps (Home, weight card, enter value, save).
- **Edit and delete:** from Day Detail. Deletes are permanent.
- **Units:** kg or lb, from device locale by default, overridable in Settings.

## 2. Data

- **Entry fields:** `type: 'weight'`, `value` in kg, `recordedAt` (UTC ISO), `localDate`, `timezone`, `source`,
  `externalId`, client-generated `id`, `createdAt`, `updatedAt`.
- **Goal:** optional row of type `weight` with a `target` in kg.
- **Units:** storage is always kg. Conversion happens only at display (1 decimal).

## 3. Layers

| Layer      | Location                       | Job                                                               |
|------------|--------------------------------|-------------------------------------------------------------------|
| Schema     | `features/entries/schema.ts`   | Validation: 20–400 range, inferred types                          |
| Repository | `db/`                          | Entry CRUD, `getDailySummary` (latest entry wins)                 |
| Service    | `features/entries/services/`   | Pure rules: latest-of-day, 7-day average                          |
| Hooks      | `features/entries/hooks/`      | `useWeightLog`, `useWeightTrend`                                  |
| Components | `features/entries/components/` | `WeightCard`, shared add/edit modal                               |
| Units      | `lib/units`                    | kg ↔ lb                                                           |
| Routes     | `app/`                         | Thin composition only                                             |

## 4. Screens and states

- **Home:** weight card showing the latest value and trend, with an add action.
- **Add/Edit modal:** numeric input, unit label, time picker, save, delete when editing.
- **History:** weekly and monthly chart plus day list, with a text alternative.
- **Every screen:** loading, empty, and error states. Empty state is friendly, with no shaming copy.

## 5. Edge cases

- Several entries in one day (latest by `recordedAt` wins, including after an edit of an earlier one)
- Fewer than 7 days of data (trend uses what exists; show nothing when there is a single reading)
- Switching unit systems with existing data (never store converted values)
- Entries logged for past days or edited after the fact
- Timezone change or daylight saving
- Optional weight import from the health store (read-only)
- App killed mid-write; storage full

## 6. Accessibility and privacy

- 44×44 pt touch targets, labels and roles, font scaling, no reliance on color alone, light and dark mode.
- All strings through i18n.
- Never log weight values. No body-shaming language.

## 7. Tests

- **Unit:** validation bounds, kg ↔ lb round trips, latest-of-day, 7-day average with gaps.
- **Component:** save updates the card and trend, invalid value shows an error, unit switch re-renders.
- **E2E (Maestro):** log weight, see the trend, change units in Settings.

## 8. Build order and status

| # | Step                                 | Status      |
|---|--------------------------------------|-------------|
| 1 | Types, constants, validation service | Done |
| 2 | Repository (shared with entries)     | Done |
| 3 | Trend service                        | Partly: change since the previous entry; 7-day average not built |
| 4 | Hooks and Home card                  | Done |
| 5 | Add/Edit modal                       | Done (no time picker yet) |
| 6 | History chart and Day Detail         | Not started |
| 7 | Optional health-store import         | Depends on `health-sync` |

## 9. Open questions

- Should weight be imported from the health store at MVP? CONTEXT.md says "optionally".
- Does the 7-day average use calendar days with data, or a rolling window of entries?
- Is the optional target weight shown on the chart, or only stored?

## 10. Implemented so far

- Home weight card: latest value to one decimal, a neutral "change since previous entry" line (no color coding), empty,
  loading and error states, and 48pt targets with labels.
- Log weight (always adds an entry, several per day are kept) and edit or delete the latest entry. The dialog reuses the
  shared amount modal; you type in your chosen unit and it is stored in kilograms (20 to 400 kg).
- Units follow the Settings choice (kg or lb, conversion 0.45359237 kg per lb).

## 11. Remaining work

- 7-day average trend and `useWeightTrend` (needs a date-range repository query), optional target weight.
- Time picker in the dialog (the entry time is always now).
- History chart and Day Detail (step 6), health-store import (step 7).
- Tests: none written on request.
