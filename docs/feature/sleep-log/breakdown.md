# Sleep log: feature breakdown

Source: `CLAUDE.md` and `CONTEXT.md` (sections 3, 4, 8, 9, 14).

## 1. Behavior

- **Entry:** bed time and wake time, or a duration directly. Imported when permitted (see `health-sync`).
- **Valid range:** 15–1,440 minutes per session. Anything outside that is rejected with a friendly message and not
  stored. Validate range only; never comment on health implications.
- **Daily total:** sessions sum per day and are attributed to the wake-up date.
- **Goal:** default 480 minutes, user editable. Progress is capped visually at 100%, but the real value is still shown.
- **Speed rule:** logging takes under 10 seconds and at most 3 taps.
- **Edit and delete:** from Day Detail. Deletes are permanent.
- **Reminders:** optional bedtime reminder at a chosen time (see `reminders`).

## 2. Data

- **Entry fields:** `type: 'sleep'`, `value` in minutes, `recordedAt` (UTC ISO, the wake time), `localDate` (the wake-up
  date), `timezone`, `source`, `externalId`, client-generated `id`, `createdAt`, `updatedAt`.
- **Goal:** one row of type `sleep` with a `target` in minutes.
- **Units:** minutes in storage. Display as hours and minutes through `Intl`.

## 3. Layers

| Layer      | Location                       | Job                                                          |
|------------|--------------------------------|--------------------------------------------------------------|
| Schema     | `features/entries/schema.ts`   | Validation: 15–1,440 range, bed/wake pair, inferred types    |
| Repository | `db/`                          | Entry CRUD, `getDailySummary`                                |
| Service    | `features/entries/services/`   | Pure rules: duration from bed/wake, wake-date attribution    |
| Hooks      | `features/entries/hooks/`      | `useSleepLog`                                                |
| Components | `features/entries/components/` | `SleepCard`, add/edit modal with bed/wake or duration        |
| Routes     | `app/`                         | Thin composition only                                        |

## 4. Screens and states

- **Home:** sleep progress card with an add action.
- **Add/Edit modal:** bed and wake time pickers (or duration), save, delete when editing.
- **History:** weekly and monthly chart plus day list, with a text alternative.
- **Every screen:** loading, empty, and error states.

## 5. Edge cases

- Sessions crossing midnight (attributed to the wake-up date)
- Daylight saving transitions inside a session (real elapsed minutes, not clock difference)
- Timezone change or travel between bed and wake
- Naps and several sessions in one day (they sum)
- Wake time before bed time is invalid input
- Duplicate imports from the health store
- Health permission revoked later in system settings
- App killed mid-write; storage full

## 6. Accessibility and privacy

- 44×44 pt touch targets, accessible time pickers on both platforms, labels and roles, font scaling, light and dark
  mode.
- All strings through i18n.
- Never log sleep values.

## 7. Tests

- **Unit:** bounds, duration from bed/wake across midnight and DST, wake-date attribution, summing sessions, dedupe.
- **Component:** save updates progress, invalid range shows an error, bed/wake and duration modes both work.
- **E2E (Maestro):** log sleep across midnight, see it on the wake date in History.

## 8. Build order and status

| # | Step                                 | Status      |
|---|--------------------------------------|-------------|
| 1 | Types, constants, validation service | Not started |
| 2 | Repository (shared with entries)     | Not started |
| 3 | Duration and attribution service     | Not started |
| 4 | Hook and Home card                   | Not started |
| 5 | Add/Edit modal                       | Not started |
| 6 | History chart and Day Detail         | Not started |
| 7 | Import from health store             | Depends on `health-sync` |

## 9. Open questions

- Is a bed/wake pair stored as two timestamps, or only the resulting duration? (The data model has one `value`.)
- Should naps be allowed, or only one main session per day?
- Which date does an imported session use when the source only gives a start time?
