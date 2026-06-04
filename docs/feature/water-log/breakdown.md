# Water log: feature breakdown

Source: `CLAUDE.md` and `CONTEXT.md` (sections 3, 4, 7, 10).

## 1. Behavior

- **Quick-add buttons:** 250 ml and 500 ml, plus a custom amount.
- **Valid range:** 1–5,000 ml per entry. Anything outside that is rejected with a friendly message and not stored.
- **Daily total:** entries sum per day. The default goal is 2,000 ml and the user can edit it.
- **Progress:** capped visually at 100%, but the real value is still shown.
- **Undo:** after a quick-add, a snackbar offers undo for a few seconds.
- **Speed rule:** logging takes under 10 seconds and at most 3 taps.
- **Edit and delete:** entries can be edited or deleted from Day Detail. Deletes are permanent.
- **Reminders:** optional, off by default. Interval between a user-set start and end time. Tapping a reminder deep-links
  to the water quick-add. Copy stays neutral, for example "Time for a glass of water?"

## 2. Data

- **Entry fields:** `type: 'water'`, `value` in ml, `recordedAt` (UTC ISO), `localDate` (`YYYY-MM-DD`), `timezone`,
  `source: 'manual'`, client-generated `id`, `createdAt`, `updatedAt`.
- **Goal:** one row of type `water` with a `target` in ml.
- **Units:** storage is always ml. The ml / fl oz conversion happens only at display (nearest 5 ml or 0.1 fl oz).

## 3. Layers

| Layer      | Location                           | Job                                                  |
|------------|------------------------------------|------------------------------------------------------|
| Schema     | `features/entries/schema.ts`       | Validation: 1–5000 range, inferred types             |
| Repository | `db/`                              | `addEntry`, `updateEntry`, `deleteEntry`, `getDailySummary` (atomic writes) |
| Service    | `features/entries/services/`       | Pure rules: validate, sum per day, cap progress      |
| Hooks      | `features/entries/hooks/`          | `useWaterLog`, `useWaterReminder`                    |
| Store      | `features/entries/store.ts`        | UI state only                                        |
| Components | `features/entries/components/`     | `WaterCard`, `UndoSnackbar`, add/edit modal          |
| Units      | `lib/units`                        | ml ↔ fl oz                                           |
| Routes     | `app/`                             | Thin composition only                                |

## 4. Screens and states

- **Home:** water progress card with quick-add buttons.
- **Add/Edit modal:** numeric input, unit label, time picker (defaults to now), save, delete when editing.
- **History:** weekly and monthly chart plus day list. Charts need a text alternative.
- **Every screen:** loading, empty, and error states.

## 5. Edge cases

- Midnight rollover while the app is open (Home must refresh)
- Timezone change or daylight saving (hence `localDate` and `timezone` per entry)
- Entries logged for past days
- Switching unit systems with existing data
- App killed mid-write; storage full
- Years of history in charts (aggregate into daily/weekly buckets)

## 6. Accessibility and privacy

- 44×44 pt touch targets, labels and roles on buttons, font scaling, no reliance on color alone, light and dark mode.
- All strings through i18n.
- Never log water values.

## 7. Tests

- **Unit:** validation bounds, unit conversion, daily sum, progress capping, repository operations.
- **Component:** quick-add updates progress, undo restores the previous total, invalid amount shows an error.
- **E2E (Maestro):** log water, then see it in History.

## 8. Build order and status

| # | Step                                  | Status                                                          |
|---|---------------------------------------|-----------------------------------------------------------------|
| 1 | Types, constants, validation service  | Done                                                            |
| 2 | Repository and migration              | Done: SQLite via op-sqlite, versioned migrations                |
| 3 | Hooks: log, undo                      | Done: data loading, undo window and actions are separate hooks  |
| 4 | Home card and quick-add               | Done: also units (ml / fl oz) and an editable goal              |
| 5 | Add/Edit modal and custom amount      | Done: one reusable amount dialog                                |
| 6 | History and Day Detail                | Done: 7 and 30 day bars, text summary, day list; tap a day to edit or delete its entries |
| 7 | Reminders                             | In-app alert only (local notifications not started)             |

Also done: midnight rollover, daylight-saving-safe day arithmetic, VoiceOver announcement for the undo message, loading
and error states on every screen.

Not verified: nothing has been run on a physical device or simulator, and the native modules (op-sqlite,
react-native-screens) have not been built yet.

## 9. Open questions

- Are 250 ml and 500 ml (8 and 16 fl oz) the final quick-add amounts? (CONTEXT.md gives them only as examples.)
- What is the default reminder interval, and the default start and end times? (The in-app alert is fixed at one hour.)
- Is 250 to 10,000 ml the right range for an editable goal? (Assumed; not in the spec.)
- Should entries be addable to a past day from Day Detail? Day Detail only changes or deletes existing entries.
